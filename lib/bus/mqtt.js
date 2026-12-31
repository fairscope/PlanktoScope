import mqtt from "mqtt"
import { pEventIterator } from "p-event"
import "observable-polyfill"

import { NoAnswer, inTime } from "../system/in-time.js"
import { NotSentError, followLink } from "./mqtt-now.js"
import { isAnswerTopic } from "./answer-topic.js"
import {
  createReplays,
  mustAskAgain,
  rememberRetained,
} from "./mqtt-retained.js"
import {
  NODE_URL,
  connectWithLogin,
  fetchPageLogin,
  pageBusUrl,
  readNodeLogin,
} from "./bus-login.js"

/*
 * The bus, for the pages and for the backend: a page reaches it through its own origin, the backend
 * on this machine, and both log in. What is said or followed before the link waits for it.
 */
const page = globalThis?.location?.host ? globalThis.location : null

export const client = mqtt.connect(page ? pageBusUrl(page) : NODE_URL, {
  protocolVersion: 5,
  // In seconds; 0 is none. A page has one, to see that its Wi-Fi is gone. The backend has none: see
  // KEEPALIVE in controller/bus_login.py.
  keepalive: page ? 60 : 0,
  properties: {
    requestResponseInformation: true,
  },
  manualConnect: true,
})

export function connect() {
  connectWithLogin(
    client,
    page ? fetchPageLogin : async () => readNodeLogin() ?? {},
  )
}

// A page has this file once somebody is there; a program says when.
if (page) connect()

const link = followLink(client)

// In ms. The backend can start before the bus, or before its login is written: it waits, and says
// so now and then rather than at each try.
const SAY_AGAIN_MS = 60_000
let saidAt = null
if (!page) {
  // Each part of the backend waits for the bus on its own
  client.setMaxListeners(0)
  client.on("close", () => {
    const login = readNodeLogin({ say: () => {} })
    if (login) Object.assign(client.options, login)
    if (saidAt !== null && performance.now() - saidAt < SAY_AGAIN_MS) return
    saidAt = performance.now()
    console.error(
      "message bus: no answer, or the link was cut. Waiting for it, with a try every second",
    )
  })
  client.on("connect", () => {
    if (saidAt !== null) console.error("message bus: connected")
    saidAt = null
  })
}

async function linked() {
  if (!client.connected)
    await new Promise((resolve) => client.once("connect", resolve))
}

async function answered(ask) {
  for (;;) {
    try {
      return await link.sent(ask())
    } catch (error) {
      if (client.connected || !(error instanceof NotSentError)) throw error
      await linked()
    }
  }
}

/**
 * For the backend: resolves once the bus has given what it keeps on every topic that is followed.
 * It answers in the order in which it is asked: one more answer says that the others have come.
 */
export async function caughtUp() {
  await linked()
  await answered(() => client.unsubscribeAsync("nothing"))
}

export async function publish(topic, data, properties = {}, options = {}) {
  if (data !== undefined) {
    data = JSON.stringify(data)
  }

  return client.publishAsync(topic, data, {
    properties: {
      ...properties,
    },
    ...options,
  })
}

/**
 * Says what the bus keeps for whoever comes later: `value`, or a promise of it. Never throws: the
 * instrument works without its copies. While the link is cut it does not wait: mqtt.js sends it
 * once the link is back.
 */
export async function publishKept(topic, value) {
  const log = (error) => console.error(`${topic} was not published:`, error)
  try {
    const sent = publish(topic, await value, null, { retain: true }).catch(log)
    if (client.connected) await sent
  } catch (error) {
    log(error)
  }
}

const SEND_MS = 5000

/** It leaves now, or fails with a NotSentError (mqtt-now.js). */
export async function publishNow(topic, data, properties) {
  link.mark()
  // On a link that is frozen but not cut, this would wait for ever, and so would what is sent after
  // it.
  return inTime(
    topic,
    link.sent(publish(topic, data, properties, { qos: 0 })),
    SEND_MS,
  )
}

export async function subscribe(topic) {
  return client.subscribeAsync(topic)
}

export async function unsubscribe(topic) {
  return client.unsubscribeAsync(topic)
}

const promises = new Map()

/*
 * Each request is answered on a topic of its own: without this, the bus would keep one subscription
 * for each request, until the page is closed.
 */
function releaseResponseTopic(responseTopic) {
  promises.delete(responseTopic)
  client.unsubscribeAsync(responseTopic).catch(() => {})
}

/**
 * The answer to a question that the instrument is asked on the bus. Who was asked can refuse it: an
 * error, in its words.
 * @param {object} [options]
 * @param {number} [options.timeoutMs]  without it, a question that nobody answers waits for ever.
 *                                      No default is safe: some commands take long.
 * @param {boolean} [options.now]  it leaves now, or fails with a NotSentError
 */
export async function request(topic, data, { timeoutMs, now = false } = {}) {
  const mark = now ? link.mark() : null
  const id = Math.random().toString().split(".")[1]
  const responseTopic = `${topic}/${id}/response`

  // Of the whole call: a question that still waits for its subscription is never sent. Without
  // `now`, one that was handed to mqtt.js can still leave when the link is back.
  let timer
  const late =
    timeoutMs === undefined
      ? null
      : new Promise((_resolve, reject) => {
          timer = setTimeout(
            () => reject(new NoAnswer(topic, timeoutMs)),
            timeoutMs,
          )
        })
  const unlessLate = (step) => (late ? Promise.race([step, late]) : step)

  const resolvers = Promise.withResolvers()
  // An error can be answered before the question has left, when nobody waits yet.
  resolvers.promise.catch(() => {})

  try {
    await unlessLate(link.sent(client.subscribeAsync(responseTopic)))

    // Before the question: the instrument can answer faster than it leaves.
    promises.set(responseTopic, resolvers)
    if (now) link.check(mark)
    await unlessLate(
      link.sent(publish(topic, data, { responseTopic }, { qos: now ? 0 : 1 })),
    )
    return await unlessLate(resolvers.promise)
  } catch (err) {
    // A subscription that failed too: mqtt.js still sends it once the link is back.
    releaseResponseTopic(responseTopic)
    throw err
  } finally {
    clearTimeout(timer)
  }
}

client.on("message", (topic, message /*packet*/) => {
  const resolvers = promises.get(topic)
  if (!resolvers) return

  let data
  try {
    data = JSON.parse(message)
    if (data?.error) {
      resolvers.reject(new Error(data.error.message ?? data.error))
    } else {
      // Whether there is a `result`, and not whether it is true: null, 0, false and "" are answers.
      const hasResult =
        typeof data === "object" && data !== null && "result" in data
      resolvers.resolve(hasResult ? data.result : data)
    }
  } catch (err) {
    resolvers.reject(err)
  } finally {
    releaseResponseTopic(topic)
  }
})

/*
 * What the bus keeps of a topic comes with the subscription, and a page subscribes once for all of
 * its observers. So the last message that the bus had kept is given to those that come later: what
 * a page that opens now would receive, and nothing else. One that was just said, or an empty one,
 * takes it away.
 */
const retained = new Map()
const followed = new Set()
const asked = new Set()
const replays = createReplays()

function askAgain(topic, handler) {
  if (!replays.ask(topic, handler)) return Promise.resolve()
  return client
    .subscribeAsync({ [topic]: { qos: 0 }, resubscribe: true })
    .finally(() => replays.answered(topic))
}

function askFor(topic, handler) {
  if (!page) {
    if (retained.has(topic)) return subscribe(topic)
    // Without the link, mqtt.js would keep each try and send them all once it is back.
    return client.connected
      ? askAgain(topic, handler)
      : linked().then(() => askAgain(topic, handler))
  }
  // The page's first subscription has no answer yet: its replay is for all
  if (asked.has(topic)) return Promise.resolve()
  if (mustAskAgain(retained, followed, topic)) return askAgain(topic, handler)

  followed.add(topic)
  asked.add(topic)
  return subscribe(topic).finally(() => asked.delete(topic))
}

/*
 * A cut is nothing to tell who follows a topic: once the link is back, mqtt.js subscribes again to
 * what it knows, and the broker replays what it keeps.
 */
async function follow(topic, handler) {
  try {
    await link.sent(askFor(topic, handler))
  } catch (error) {
    if (!(error instanceof NotSentError)) throw error
  }
}

client.on("message", (topic, message, packet) => {
  const raw = message.toString()
  try {
    message = JSON.parse(raw)
  } catch {}
  const kept = packet?.retain === true
  rememberRetained(retained, topic, raw, message, packet)
  /* The second argument is the `retain` flag of the bus, for observeKept(). */
  const late = kept ? replays.take(topic) : null
  if (late) late.forEach((handler) => handler(message, kept))
  else client.emit(`message:${topic}`, message, kept)
  console.debug("mqtt message", { topic, message })
})

client.on("connect", (packet) => {
  replays.clear()
  console.debug("mqtt connect", { packet })
})

client.on("disconnect", () => {
  console.debug("mqtt disconnect")
})

client.on("offline", () => {
  console.debug("mqtt offline")
})

client.on("reconnect", () => {
  console.debug("mqtt reconnect")
})

let lastError = null
client.on("error", (error) => {
  // The same one at each try is told once, until the link is back.
  if (!page && saidAt !== null && error?.message === lastError) return
  lastError = error?.message
  console.error("mqtt error", error)
})

const handlers = new Map()
export async function procedure(topic, handler) {
  // Without `resubscribe`, mqtt.js says yes to a topic that it has already tried, without asking.
  await answered(() =>
    client.subscribeAsync({ [topic]: { qos: 0 }, resubscribe: true }),
  )
  handlers.set(topic, handler)
}

// An async listener that throws would stop the backend: a response that cannot be sent is logged
// here.
client.on("message", (topic, message, packet) => {
  dispatch(topic, message, packet).catch((err) => {
    console.error("mqtt: procedure dispatch failed", { topic, err })
  })
})

async function dispatch(topic, message, packet) {
  const handler = handlers.get(topic)
  if (!handler) return

  const { responseTopic, correlationData } = packet.properties || {}

  async function respond(data) {
    if (!isAnswerTopic(responseTopic)) return

    await publish(
      responseTopic,
      data,
      {
        correlationData,
      },
      // Whoever asked has given up after a cut: an answer does not wait for the link.
      { qos: 0 },
    )
  }

  let data
  if (message.length > 0) {
    try {
      data = JSON.parse(message.toString())
    } catch (err) {
      await respond({ error: err.message })
      return
    }
  }

  let result
  try {
    result = await handler(data)
  } catch (err) {
    console.error(err)

    await respond({ error: { message: err.message } })
    // One question, one response: without this, `{}` would follow the error.
    return
  }

  await respond({ result })
}

export async function watch(topic) {
  const iterator = pEventIterator(client, `message:${topic}`)
  await subscribe(topic)
  return iterator
}

/**
 * What is said on a topic, decoded, as an Observable of `{ message, kept }`, whatever becomes of
 * the link meanwhile. `kept`: the bus had it before, and it was not just said, for who must tell how
 * things were left from what has just happened. A subscription that the bus refuses goes to `error`.
 */
export function observeKept(topic) {
  return new Observable((subscriber) => {
    const event = `message:${topic}`
    const handler = (message, kept) =>
      subscriber.next({ message, kept: kept === true })
    client.on(event, handler)
    subscriber.addTeardown(() => {
      client.removeListener(event, handler)
      replays.forget(topic, handler)
    })
    /* In a microtask: the observer does not have its subscription yet. */
    if (retained.has(topic))
      queueMicrotask(() => handler(retained.get(topic), true))
    follow(topic, handler).catch((error) => subscriber.error(error))
  })
}

export const observe = (topic) =>
  observeKept(topic).map(({ message }) => message)
