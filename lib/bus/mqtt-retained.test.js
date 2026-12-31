import { strict as assert } from "node:assert"
import test from "node:test"

import {
  createReplays,
  mustAskAgain,
  rememberRetained,
} from "./mqtt-retained.js"

test("a retained message is kept under its topic", () => {
  const m = rememberRetained(
    new Map(),
    "status/light",
    '{"status":"On"}',
    { status: "On" },
    { retain: true },
  )
  assert.deepEqual(m.get("status/light"), { status: "On" })
})

test("a live message is not kept", () => {
  const m = rememberRetained(
    new Map(),
    "status/light",
    '{"status":"On"}',
    { status: "On" },
    { retain: false },
  )
  assert.equal(
    m.has("status/light"),
    false,
    "a one-shot message must not be replayed to later observers",
  )
})

test("a message with no packet is not kept", () => {
  const m = rememberRetained(new Map(), "status/light", "{}", {}, undefined)
  assert.equal(m.has("status/light"), false)
})

test("retained deletion clears the entry rather than caching an empty payload", () => {
  const m = new Map([["status/light", { status: "On" }]])
  rememberRetained(m, "status/light", "", "", { retain: true })
  assert.equal(
    m.has("status/light"),
    false,
    "a cleared topic must stop hydrating pages",
  )
})

test("a later retained message replaces the earlier one", () => {
  const m = new Map()
  rememberRetained(
    m,
    "status/light",
    '{"status":"On"}',
    { status: "On" },
    { retain: true },
  )
  rememberRetained(
    m,
    "status/light",
    '{"status":"Off"}',
    { status: "Off" },
    { retain: true },
  )
  assert.deepEqual(m.get("status/light"), { status: "Off" })
})

test("a live message takes out what was kept before it: it is out of date", () => {
  const m = new Map([
    ["status/light", { status: "On" }],
    ["status/pump", { status: "Done" }],
  ])
  rememberRetained(
    m,
    "status/light",
    '{"status":"Off"}',
    { status: "Off" },
    { retain: false },
  )
  assert.equal(
    m.has("status/light"),
    false,
    "the lamp turned off would be shown on by the next page",
  )
  assert.deepEqual(m.get("status/pump"), { status: "Done" })
})

test("the next observer then asks the broker again, and only then", () => {
  const m = new Map()
  const followed = new Set()
  assert.equal(
    mustAskAgain(m, followed, "status/light"),
    false,
    "the first SUBSCRIBE brings the replay",
  )
  followed.add("status/light")
  rememberRetained(
    m,
    "status/light",
    '{"status":"On"}',
    { status: "On" },
    { retain: true },
  )
  assert.equal(
    mustAskAgain(m, followed, "status/light"),
    false,
    "the cache is current",
  )
  rememberRetained(
    m,
    "status/light",
    '{"status":"Off"}',
    { status: "Off" },
    { retain: false },
  )
  assert.equal(mustAskAgain(m, followed, "status/light"), true)
  rememberRetained(
    m,
    "status/light",
    '{"status":"Off"}',
    { status: "Off" },
    { retain: true },
  )
  assert.equal(mustAskAgain(m, followed, "status/light"), false)
})

test("a replay asked for again is for the observers that asked, one SUBSCRIBE for all of them", () => {
  const replays = createReplays()
  const lamp = () => {}
  const summary = () => {}
  assert.equal(
    replays.take("status/light"),
    null,
    "nobody asked again: it is for every observer",
  )
  assert.equal(replays.ask("status/light", lamp), true)
  assert.equal(
    replays.ask("status/light", summary),
    false,
    "the SUBSCRIBE on its way serves both",
  )
  assert.equal(replays.take("status/pump"), null, "another topic")
  assert.deepEqual([...replays.take("status/light")], [lamp, summary])
  assert.equal(replays.take("status/light"), null)
})

test("the answer to a SUBSCRIBE and its replay come in any order", () => {
  const first = () => {}
  const second = () => {}
  const before = createReplays()
  before.ask("status/light", first)
  before.answered("status/light")
  assert.equal(
    before.ask("status/light", second),
    true,
    "the replay may be out already: ask for another",
  )
  assert.deepEqual([...before.take("status/light")], [first, second])
  assert.deepEqual(
    [...before.take("status/light")],
    [],
    "the second replay is not for those already there",
  )
  assert.equal(before.take("status/light"), null)

  const after = createReplays()
  after.ask("status/light", first)
  assert.deepEqual([...after.take("status/light")], [first])
  after.answered("status/light")
  assert.equal(after.take("status/light"), null)
})

test("an observer that is gone is not kept, on a topic the broker keeps nothing for", () => {
  const replays = createReplays()
  const left = () => {}
  const here = () => {}
  replays.ask("status/imager", left)
  replays.answered("status/imager")
  replays.forget("status/imager", left)
  replays.forget("status/pump", left)
  assert.equal(
    replays.ask("status/imager", here),
    true,
    "the next observer asks for itself",
  )
  assert.deepEqual([...replays.take("status/imager")], [here])
})

test("after a reconnection the replays are for every observer again", () => {
  const replays = createReplays()
  replays.ask("status/light", () => {})
  replays.clear()
  assert.equal(replays.take("status/light"), null)
  assert.equal(
    replays.ask("status/light", () => {}),
    true,
  )
})

test("topics do not bleed into each other", () => {
  const m = new Map()
  rememberRetained(m, "status/light", "1", 1, { retain: true })
  rememberRetained(m, "status/bubbler", "2", 2, { retain: true })
  assert.equal(m.get("status/light"), 1)
  assert.equal(m.get("status/bubbler"), 2)
})
