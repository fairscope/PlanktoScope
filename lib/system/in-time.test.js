import assert from "node:assert/strict"
import { test } from "node:test"

import { NoAnswer, inTime } from "./in-time.js"

test("what comes in time is given, a failure too", async () => {
  assert.equal(await inTime("light", Promise.resolve(4), 1000), 4)
  await assert.rejects(
    inTime("light", Promise.reject(new Error("no lamp")), 1000),
    /^Error: no lamp$/,
  )
})

test("what does not come is a NoAnswer that says who, and after how long", async () => {
  await assert.rejects(inTime("light", new Promise(() => {}), 20), (error) => {
    assert.ok(error instanceof NoAnswer)
    assert.equal(error.message, "no answer on light within 0.02 s")
    return true
  })
})
