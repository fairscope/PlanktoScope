import assert from "node:assert/strict"
import { EventEmitter } from "node:events"
import { test } from "node:test"

import { followLink } from "./mqtt-now.js"

test("a command belongs to the link it was asked on", () => {
  const client = Object.assign(new EventEmitter(), { connected: false })
  const link = followLink(client)
  assert.throws(() => link.mark(), { name: "NotSentError" })

  client.connected = true
  const mark = link.mark()
  link.check(mark)

  client.connected = false
  client.emit("close")
  assert.throws(() => link.check(mark), { name: "NotSentError" })

  client.connected = true
  assert.throws(() => link.check(mark), { name: "NotSentError" })
  link.check(link.mark())
})
