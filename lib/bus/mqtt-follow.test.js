/*
 * lib/bus/mqtt.js as the backend uses it, on a small broker made for this test: several
 * parts follow one topic, and one that comes late gets what the broker keeps now.
 */
import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import net from "node:net"
import { after, before, test } from "node:test"
import { setTimeout as sleep } from "node:timers/promises"

import mqttPacket from "mqtt-packet"

import { until } from "../system/test-until.js"

const kept = new Map()
const peers = new Set()
const published = []
/* topic → what is answered to a question; "cut": the link is, before it leaves */
const answers = new Map()
const send = (peer, packet) =>
  peer.write(mqttPacket.generate(packet, { protocolVersion: 5 }))

function publish(topic, payload, { retain = true } = {}) {
  if (retain) kept.set(topic, payload)
  // A client that already follows the topic is not told whether the broker keeps it.
  for (const peer of peers)
    if (peer.topics.has(topic))
      send(peer, { cmd: "publish", topic, payload, qos: 0, retain: false })
}

const server = net.createServer((peer) => {
  peer.topics = new Set()
  peers.add(peer)
  peer.on("close", () => peers.delete(peer)).on("error", () => {})
  const parser = mqttPacket.parser({ protocolVersion: 5 })
  peer.on("data", (data) => parser.parse(data))
  parser.on("packet", (packet) => {
    const { cmd, messageId, subscriptions, properties } = packet
    if (cmd === "publish") published.push(packet)
    if (cmd === "publish" && answers.has(packet.topic)) {
      send(peer, {
        cmd: "publish",
        topic: properties.responseTopic,
        payload: JSON.stringify(answers.get(packet.topic)),
        qos: 0,
        retain: false,
      })
    }
    if (cmd === "connect")
      send(peer, { cmd: "connack", reasonCode: 0, sessionPresent: false })
    if (cmd === "pingreq") send(peer, { cmd: "pingresp" })
    if (cmd === "unsubscribe")
      send(peer, { cmd: "unsuback", messageId, granted: [17] })
    if (cmd !== "subscribe") return
    if (
      answers.get(subscriptions[0].topic.replace(/\/\d+\/response$/, "")) ===
      "cut"
    )
      return peer.destroy()
    send(peer, {
      cmd: "suback",
      messageId,
      granted: subscriptions.map(() => 0),
    })
    for (const { topic } of subscriptions) {
      peer.topics.add(topic)
      if (kept.has(topic))
        send(peer, {
          cmd: "publish",
          topic,
          payload: kept.get(topic),
          qos: 0,
          retain: true,
        })
    }
  })
})

let caughtUp, client, connect, observe, procedure, request, subscribe
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  const login = `
    export const NODE_URL = "mqtt://127.0.0.1:${server.address().port}"
    export const connectWithLogin = (client) => client.connect()
    export const fetchPageLogin = null, pageBusUrl = null, readNodeLogin = () => null`
  registerHooks({
    resolve: (specifier, context, next) =>
      specifier === "./bus-login.js"
        ? {
            url: `data:text/javascript,${encodeURIComponent(login)}`,
            shortCircuit: true,
          }
        : next(specifier, context),
  })
  ;({ caughtUp, client, connect, observe, procedure, request, subscribe } =
    await import("./mqtt.js"))
  connect()
})
after(() => {
  client.end(true)
  server.close()
})

const listen = (topic) => {
  const heard = []
  observe(topic).subscribe({ next: (message) => heard.push(message.status) })
  return heard
}

test("one that comes late gets what is kept now, not what was kept before", async () => {
  kept.set("status/a", '{"status":"Started"}')
  const first = listen("status/a")
  await until(() => first.length > 0)
  publish("status/a", '{"status":"Done"}')
  await sleep(50)
  const late = listen("status/a")
  await sleep(50)
  assert.deepEqual(late, ["Done"])
  assert.deepEqual(
    first,
    ["Started", "Done"],
    "the one already there does not hear it twice",
  )
})

test("a message that is not kept does not hide the one that is", async () => {
  kept.set("status/b", '{"status":"Started"}')
  await subscribe("status/b") // another part of the backend, without observe()
  await sleep(50)
  publish("status/b", '{"type":"progress"}', { retain: false })
  await sleep(50)
  const late = listen("status/b")
  await sleep(50)
  assert.deepEqual(late, ["Started"])
})

test("with nothing published since, the kept one is handed over", async () => {
  kept.set("status/c", '{"status":"On"}')
  const first = listen("status/c")
  await sleep(50)
  const late = listen("status/c")
  await sleep(50)
  assert.deepEqual([first, late], [["On"], ["On"]])
})

test("an answer does not wait for the link", async () => {
  await procedure("orders/read", async () => 7)
  for (const peer of peers) {
    send(peer, {
      cmd: "publish",
      topic: "orders/read",
      payload: "{}",
      qos: 0,
      retain: false,
      properties: { responseTopic: "orders/read/1/response" },
    })
  }
  await sleep(50)
  const [answer] = published
  assert.deepEqual(
    [answer.topic, answer.qos, JSON.parse(answer.payload)],
    ["orders/read/1/response", 0, { result: 7 }],
  )
})

test("a question that is refused fails in the words of who was asked", async () => {
  for (const error of ["no such focus", { message: "no such focus" }]) {
    answers.set("orders/refuse", { error })
    const refused = await request(
      "orders/refuse",
      {},
      { timeoutMs: 1000, now: true },
    ).catch((why) => why)
    assert.deepEqual(
      [refused instanceof Error, refused.message],
      [true, "no such focus"],
    )
  }
})

test("once the bus has caught up, all that it keeps has come, for each part that follows", async () => {
  const topics = Array.from({ length: 30 }, (_, n) => `status/many/${n}`)
  for (const topic of topics) kept.set(topic, '{"status":"Paused"}')
  const heard = [...topics, topics[0]].map(listen)
  await caughtUp()
  assert.ok(heard.every(([status]) => status === "Paused"))
})

test("a question that had not left when the link was cut was not sent", async () => {
  answers.set("orders/cut", "cut")
  await assert.rejects(
    request("orders/cut", {}, { timeoutMs: 1000, now: true }),
    { name: "NotSentError" },
  )
  assert.equal(
    published.some(({ topic }) => topic === "orders/cut"),
    false,
  )
})
