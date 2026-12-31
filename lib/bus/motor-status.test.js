import assert from "node:assert/strict"
import { test } from "node:test"

import { sentences } from "../system/sentences.js"
import { faultIn } from "./motor-status.js"

test("a motor that failed says why, and what to do", () => {
  const { title, detail } = faultIn({
    status: "Interrupted",
    reason: "fault",
    error: "The motor of the pump does not answer",
  })
  assert.equal(
    sentences(title, detail),
    "The motor of the pump does not answer. Try again, or turn the instrument off and unplug it.",
  )
})

test("a move that goes on, that is over or that was stopped is not a failure", () => {
  for (const message of [
    { status: "Started", duration: 3 },
    { status: "Done" },
    { status: "Interrupted" },
    { status: "Interrupted", reason: "restarted" },
    { status: "Interrupted", reason: "connection lost" },
    null,
    undefined,
  ])
    assert.equal(faultIn(message), null, JSON.stringify(message))
})
