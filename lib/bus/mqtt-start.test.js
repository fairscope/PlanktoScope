/* The backend, or a page, before the bus is there: it waits, and works once the bus has come. */
import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import net from "node:net"
import { after, test } from "node:test"
import { setTimeout as sleep } from "node:timers/promises"

import mqttPacket from "mqtt-packet"

const logins = []
const keepalives = []
const topics = []
let cutAt = "orders/read"
let cuts = 0 // so many connections are cut at once
const server = net.createServer((peer) => {
  peer.on("error", () => {})
  const send = (packet) =>
    peer.write(mqttPacket.generate(packet, { protocolVersion: 5 }))
  const parser = mqttPacket.parser({ protocolVersion: 5 })
  peer.on("data", (data) => parser.parse(data))
  parser.on(
    "packet",
    ({ cmd, messageId, subscriptions, password, keepalive }) => {
      if (cmd === "connect" && cuts > 0) {
        cuts -= 1
        return peer.destroy()
      }
      if (cmd === "connect") {
        logins.push(String(password))
        keepalives.push(keepalive)
        send({
          cmd: "connack",
          reasonCode: String(password) === "good" ? 0 : 135,
          sessionPresent: false,
        })
        if (String(password) !== "good") peer.end()
      }
      if (cmd === "unsubscribe")
        send({ cmd: "unsuback", messageId, granted: [17] })
      if (cmd !== "subscribe") return
      if (subscriptions.some(({ topic }) => topic === cutAt)) {
        cutAt = null
        return peer.destroy()
      }
      for (const { topic } of subscriptions) topics.push(topic)
      send({ cmd: "suback", messageId, granted: subscriptions.map(() => 0) })
      for (const { topic } of subscriptions) {
        if (topic === "status/a")
          send({
            cmd: "publish",
            topic,
            payload: '"kept"',
            qos: 0,
            retain: true,
          })
      }
    },
  )
})

const listen = (port) =>
  new Promise((resolve) => server.listen(port, "127.0.0.1", resolve))

const clients = []
after(() => {
  for (const client of clients) client.end(true)
  server.close()
})

test("a procedure of the backend waits for the bus, through a cut and a login that changes", async (t) => {
  await listen(0)
  const { port } = server.address()
  await new Promise((resolve) => server.close(resolve))

  globalThis.busPassword = "old"
  const login = `
    export const NODE_URL = "mqtt://127.0.0.1:${port}"
    export const readNodeLogin = () => ({ username: "backend", password: globalThis.busPassword })
    export const connectWithLogin = (client, get) => get().then((login) => (Object.assign(client.options, login), client.connect()))
    export const fetchPageLogin = async () => readNodeLogin(), pageBusUrl = () => NODE_URL`
  registerHooks({
    resolve: (specifier, context, next) =>
      specifier === "./bus-login.js"
        ? {
            url: `data:text/javascript,${encodeURIComponent(login)}`,
            shortCircuit: true,
          }
        : next(specifier, context),
  })
  const said = []
  t.mock.method(console, "error", (...words) => said.push(words.join(" ")))
  const lost = []
  const onLost = (error) => lost.push(error)
  process.on("unhandledRejection", onLost)
  t.after(() => process.off("unhandledRejection", onLost))

  const mqtt = await import("./mqtt.js")
  clients.push(mqtt.client)
  mqtt.connect()
  let ready = false
  const started = mqtt
    .procedure("orders/read", async () => 7)
    .then(() => (ready = true))

  const heard = []
  mqtt
    .observe("status/a")
    .subscribe({ next: (message) => heard.push(message), error: onLost })
  let known = null
  const caughtUp = mqtt.caughtUp().then(() => (known = [...heard]))

  await sleep(2500) // two tries refused
  assert.deepEqual([ready, known], [false, null])
  assert.equal(
    said.filter((line) => line.includes("message bus: no answer")).length,
    1,
    said.join("\n"),
  )

  await listen(port)
  await sleep(1500)
  globalThis.busPassword = "good" // written again by os/mosquitto/bus-logins.sh
  await started
  await caughtUp
  assert.ok(known.length > 0, "what the bus keeps had come")
  assert.ok(logins.includes("old") && logins.at(-1) === "good", logins.join())
  assert.deepEqual(
    [...new Set(keepalives)],
    [0],
    "the broker is not asked to count its silence",
  )
  assert.equal(cutAt, null, "the first subscription was cut")
  assert.ok(topics.includes("orders/read"))
  await sleep(50)
  // mqtt.js asks again too after a cut: what is kept can be heard twice
  assert.deepEqual([...new Set(heard)], ["kept"])
  assert.ok(topics.length <= 8, `not asked once a try: ${topics.join()}`)
  assert.deepEqual(lost, [])
})

test("a page that opens while the link is cut follows its topics all the same", async (t) => {
  t.mock.method(console, "debug", () => {})
  globalThis.location = { host: "instrument" }
  t.after(() => delete globalThis.location)
  cuts = 1
  const mqtt = await import("./mqtt.js?page")
  clients.push(mqtt.client)
  const heard = await new Promise((next, error) =>
    mqtt.observeKept("status/a").subscribe({ next, error }),
  )
  assert.equal(cuts, 0)
  assert.deepEqual(heard, { message: "kept", kept: true })
})
