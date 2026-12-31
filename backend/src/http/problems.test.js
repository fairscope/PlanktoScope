import assert from "node:assert/strict"
import { test } from "node:test"

import { NoAnswer } from "../../../lib/system/in-time.js"
import { Refusal } from "../../../lib/system/refusal.js"
import { ApiProblem, allows, problemOf } from "./problems.js"

test("roles: viewer < operator < admin, and none is public", () => {
  assert.equal(allows(null, "none"), true)
  assert.equal(allows(null, "viewer"), false)
  assert.equal(allows({ role: "operator" }, "viewer"), true)
  assert.equal(allows({ role: "operator" }, "admin"), false)
  assert.equal(allows({ role: "admin" }, "operator"), true)
  assert.equal(allows({ role: "something-new" }, "viewer"), true)
  assert.equal(allows({ role: "something-new" }, "operator"), false)
})

const answered = (error, options) =>
  JSON.parse(JSON.stringify(problemOf(error, options)))

test("a refusal says why, and its call what was not done", () => {
  const refusal = new Refusal("busy", "It is being segmented.", { path: "a" })
  assert.deepEqual(answered(refusal, { failed: "Nothing was deleted" }), {
    type: "/api/v1/problems/busy",
    title: "Nothing was deleted",
    status: 409,
    path: "a",
    detail: "It is being segmented.",
  })
  const whole = new ApiProblem(
    "busy",
    "The pump is turning",
    "Wait, or stop it first.",
  )
  assert.equal(
    problemOf(whole, { failed: "Nothing was started" }),
    whole,
    "one that has said it all stays as it is",
  )
})

test("a part that does not answer may have done it, unless it was only read", () => {
  const silence = new NoAnswer("actuator/light", 5000)
  const [told, read] = [answered(silence), answered(silence, { reads: true })]
  for (const { type, status, title, detail } of [told, read]) {
    assert.deepEqual(
      [type, status, title],
      [
        "/api/v1/problems/no-answer",
        503,
        "A part of the instrument did not answer",
      ],
    )
    assert.doesNotMatch(detail, /light/)
  }
  assert.match(told.detail, /^It may still have done what was asked/)
  assert.match(read.detail, /^Try again\./)
})

test("what broke stays out of the words for a person, on one line and not too long", () => {
  const { title, detail, said } = answered(
    new Error(`EACCES: "x"\n  at y ${"z".repeat(1000)}`),
  )
  assert.deepEqual(
    [title, detail],
    [
      "The instrument answered with an error",
      "Try again; if it happens again, restart the instrument.",
    ],
  )
  assert.match(said, /^EACCES: "x" at y z+$/)
  assert.equal(said.length, 300)
  const full = Object.assign(
    new Error("ENOSPC: no space left on device, write"),
    { code: "ENOSPC" },
  )
  for (const failed of [undefined, "Nothing was saved"])
    assert.match(
      answered(full, { failed }).detail,
      /^The storage is full: make room in Storage/,
    )
  // A call that says what was not done keeps the rest for the journal.
  assert.deepEqual(
    answered(new Error("EACCES"), { failed: "The logs could not be read" }),
    {
      type: "/api/v1/problems/service-error",
      title: "The logs could not be read",
      status: 500,
      detail: "Try again.",
    },
  )
})
