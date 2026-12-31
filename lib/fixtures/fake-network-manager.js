import { mkdtemp, rm } from "node:fs/promises"
import net from "node:net"
import os from "node:os"
import path from "node:path"

import { createClient } from "dbus.js"
import { marshall, unmarshalMessages } from "dbus.js/lib/message.js"
import readLine from "dbus.js/lib/readline.js"

/*
 * A network service for the tests, on a socket of its own in a temporary
 * folder: it speaks D-Bus, so what is tested is what would leave the backend,
 * and it never touches the network of the machine that runs the tests.
 *
 * It copies what NetworkManager's documentation says of the parts used here
 * and nothing else. What a real radio does is for a trial on an instrument.
 */
const NM = "org.freedesktop.NetworkManager"
const ROOT = "/org/freedesktop/NetworkManager"
export const DEVICE = `${ROOT}/Devices/2`

export const HOTSPOT = {
  connection: { id: ["s", "wlan0-hotspot"], type: ["s", "802-11-wireless"] },
  "802-11-wireless": {
    ssid: ["ay", [...Buffer.from("PlanktoScope test")]],
    mode: ["s", "ap"],
  },
  "802-11-wireless-security": {
    "key-mgmt": ["s", "wpa-psk"],
    psk: ["s", "made-up-own-42"],
  },
}

const asDict = (object) => Object.entries(object)

export async function startFakeNetworkManager({
  networks = {}, // ssid (or another key, with `ssid`) -> { password, fails: reason code, silent, noAddress, flags… }
  hotspot = true,
  autoconnect = true, // NetworkManager starts the hotspot alone when the radio is free
} = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "fake-nm-"))
  const file = path.join(dir, "bus")
  const peers = new Set()
  const fake = {
    networks,
    autoconnect,
    wifi: true,
    scans: true,
    hotspotStarts: true,
    device: { State: 30, LastScan: Math.round(os.uptime() * 1000) }, // in ms since power-on: just now
    active: null, // { path, profile, State }
    profiles: new Map(), // path -> { settings, disk }
    calls: [], // [member, body]
    refuse: new Set(), // members that answer an error
    onCall: null,
    more: null, // (message) => an answer, for a test of another part
  }
  let serial = 1
  let count = 1

  const id = (profile) => profile?.settings.connection.id[1]
  const ssidOf = (profile) =>
    Buffer.from(profile.settings["802-11-wireless"].ssid[1]).toString()
  fake.on = () =>
    fake.active?.State === 2
      ? ssidOf(fake.profiles.get(fake.active.profile))
      : null
  fake.kept = () =>
    [...fake.profiles.values()].filter((p) => id(p) === "wlan0-joined")
  fake.add = (settings, disk = true, alone = false) => {
    const at = `${ROOT}/Settings/${count++}`
    fake.profiles.set(at, { settings, disk, alone }) // alone: NetworkManager starts it by itself
    return at
  }

  function signal(at, iface, member, signature, body) {
    for (const peer of peers) {
      if (
        !peer.matches.some(
          (rule) =>
            rule.includes(`path='${at}'`) &&
            rule.includes(`member='${member}'`),
        )
      )
        continue
      peer.stream.write(
        marshall({
          type: 4,
          serial: serial++,
          path: at,
          interface: iface,
          member,
          signature,
          body,
        }),
      )
    }
  }
  function moveTo(State, reason) {
    const before = fake.device.State
    fake.device.State = State
    signal(DEVICE, `${NM}.Device`, "StateChanged", "uuu", [
      State,
      before,
      reason,
    ])
  }
  function free() {
    fake.active = null
    moveTo(30, 0)
    if (!fake.autoconnect) return
    // A network in range that starts alone comes before the hotspot, whose priority is the lowest
    const other = [...fake.profiles].find(
      ([, p]) => p.alone && fake.networks[ssidOf(p)],
    )
    const own =
      other ?? [...fake.profiles].find(([, p]) => id(p) === "wlan0-hotspot")
    if (own) setTimeout(() => !fake.active && fake.activate(own[0]), 5)
  }
  fake.activate = (profile) => {
    const active = {
      path: `${ROOT}/ActiveConnection/${count++}`,
      profile,
      State: 1,
    }
    fake.active = active
    moveTo(40, 60)
    const { settings } = fake.profiles.get(profile)
    const network = fake.networks[ssidOf({ settings })]
    const own = id({ settings }) === "wlan0-hotspot"
    setTimeout(() => {
      if (fake.active !== active || network?.silent) return
      let reason = 0
      if (own) reason = fake.hotspotStarts ? 0 : 4
      else if (!network || network.fails) reason = network?.fails ?? 53
      else if (
        (settings["802-11-wireless-security"]?.psk[1] ?? null) !==
        (network.password ?? null)
      )
        reason = 7
      if (reason) {
        moveTo(120, reason)
        return free()
      }
      active.State = 2
      active.address = own
        ? "192.168.4.1"
        : network.noAddress
          ? null
          : "10.0.0.7"
      moveTo(100, 0)
    }, fake.slow ?? 5)
    return active.path
  }
  fake.leaveRadio = free // its network went away
  fake.reboot = () => {
    for (const [at, profile] of fake.profiles)
      if (!profile.disk) fake.profiles.delete(at)
    for (const peer of peers) peer.stream.destroy()
    free()
  }

  function properties(at, iface) {
    if (at === ROOT)
      return {
        WirelessEnabled: ["b", !fake.off],
        ActiveConnections: [
          "ao",
          fake.cable ? [`${ROOT}/ActiveConnection/cable`] : [],
        ],
      }
    if (at === `${ROOT}/ActiveConnection/cable`)
      return { Type: ["s", "802-3-ethernet"], State: ["u", 2] }
    if (at === DEVICE && iface === `${NM}.Device`) {
      return {
        State: ["u", fake.wifi ? fake.device.State : 20],
        ActiveConnection: ["o", fake.active?.path ?? "/"],
        Ip4Config: ["o", fake.active?.address ? `${ROOT}/IP4Config/1` : "/"],
      }
    }
    if (at === DEVICE) return { LastScan: ["x", fake.device.LastScan] }
    if (at === `${ROOT}/IP4Config/1`) {
      if (!fake.active?.address) throw new Error("no such object") // the network was left meanwhile
      return {
        AddressData: ["aa{sv}", [[["address", ["s", fake.active.address]]]]],
      }
    }
    if (fake.active?.path === at) {
      const profile = fake.profiles.get(fake.active.profile)
      if (!profile) throw new Error("no such object") // it was deleted meanwhile
      return {
        Id: ["s", id(profile)],
        State: ["u", fake.active.State],
        Connection: ["o", fake.active.profile],
      }
    }
    const point =
      /AccessPoint\/(\d+)$/.exec(at) && points()[Number(at.split("/").pop())]
    if (!point) throw new Error("no such object")
    return {
      Ssid: ["ay", [...Buffer.from(point.ssid)]],
      Frequency: ["u", point.frequency ?? 2412],
      Strength: ["y", point.strength ?? 50],
      Flags: ["u", point.flags ?? (point.password ? 1 : 0)],
      WpaFlags: ["u", 0],
      RsnFlags: ["u", point.rsn ?? (point.password ? 0x188 : 0)],
    }
  }
  const points = () =>
    Object.entries(fake.networks)
      .filter(([, n]) => !n.unseen)
      .map(([ssid, n]) => ({ ssid, ...n }))

  function answer({ path: at, member, body = [] }, peer) {
    fake.calls.push([member, body])
    fake.onCall?.(member)
    if (fake.refuse.has(member))
      throw new Error(`refused: ${JSON.stringify(body)}`)
    const more = fake.more?.({ path: at, member, body })
    if (more) return more
    switch (member) {
      case "Hello":
        return ["s", [":1.1"]]
      case "AddMatch":
        peer.matches.push(body[0])
        return []
      case "RemoveMatch":
        peer.matches.splice(peer.matches.indexOf(body[0]), 1)
        return []
      case "GetDeviceByIpIface":
        if (fake.wifi === null) throw new Error("no such device")
        return ["o", [DEVICE]]
      case "GetAll":
        return ["a{sv}", [asDict(properties(at, body[0]))]]
      case "GetAllAccessPoints":
        return ["ao", [points().map((_, i) => `${ROOT}/AccessPoint/${i}`)]]
      case "RequestScan":
        if (!fake.scans) throw new Error("not now")
        setTimeout(() => (fake.device.LastScan += 1000), 40)
        return []
      case "ListConnections":
        return ["ao", [[...fake.profiles.keys()]]]
      case "GetSettings": {
        // As NetworkManager: never the secrets
        const entries = Object.entries(fake.profiles.get(at).settings)
          .filter(([section]) => section !== "802-11-wireless-security")
          .map(([section, values]) => [section, asDict(values)])
        return ["a{sa{sv}}", [entries]]
      }
      case "GetSecrets":
        return [
          "a{sa{sv}}",
          [[[body[0], asDict(fake.profiles.get(at).settings[body[0]] ?? {})]]],
        ]
      case "ActivateConnection":
        return ["o", [fake.activate(body[0])]]
      case "AddAndActivateConnection2": {
        const variant = ([key, [tree, [value]]]) => [key, [tree[0].type, value]]
        const settings = Object.fromEntries(
          body[0].map(([section, values]) => [
            section,
            Object.fromEntries(values.map(variant)),
          ]),
        )
        settings["802-11-wireless"].ssid = [
          "ay",
          [...settings["802-11-wireless"].ssid[1]],
        ]
        const persist = body[3].find(([key]) => key === "persist")?.[1][1][0]
        const profile = fake.add(settings, persist !== "memory")
        return ["ooa{sv}", [profile, fake.activate(profile), []]]
      }
      case "Update2":
        if (body[1] === 1) fake.profiles.get(at).disk = true
        return ["a{sv}", [[]]]
      case "Delete":
        fake.profiles.delete(at)
        if (fake.active?.profile === at) free()
        return []
    }
    throw new Error(`not in the fake: ${member}`)
  }

  const server = net.createServer((stream) => {
    const peer = { stream, matches: [] }
    peers.add(peer)
    stream.on("error", () => {}).on("close", () => peers.delete(peer))
    readLine(stream, () => {
      stream.write("OK 0123456789abcdef0123456789abcdef\r\n")
      readLine(stream, () => {
        unmarshalMessages(
          stream,
          (message) => {
            const reply = { serial: serial++, replySerial: message.serial }
            try {
              const [signature, body] = answer(message, peer)
              Object.assign(
                reply,
                { type: 2 },
                signature && { signature, body },
              )
            } catch (err) {
              const errorName = `${NM}.Failed`
              Object.assign(reply, {
                type: 3,
                errorName,
                signature: "s",
                body: [err.message],
              })
            }
            if (!stream.destroyed) stream.write(marshall(reply))
          },
          {},
        )
        // The first calls come with the end of the greeting
        setImmediate(() => stream.emit("readable"))
      })
    })
  })
  await new Promise((resolve) => server.listen(file, resolve))

  fake.address = `unix:path=${file}`
  fake.openBus = () => createClient({ busAddress: fake.address })
  fake.close = async () => {
    for (const { stream } of peers) stream.destroy()
    await new Promise((resolve) => server.close(resolve))
    await rm(dir, { recursive: true, force: true })
  }
  if (hotspot) {
    const at = fake.add(HOTSPOT)
    fake.activate(at)
  }
  return fake
}
