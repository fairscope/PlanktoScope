import assert from "node:assert/strict"
import { test } from "node:test"

import { asError } from "./dbus-helpers.js"

test("the reason that a service refuses with is kept, whatever it is thrown as", () => {
  assert.equal(
    asError(["signature verification failed: Verify error"]).message,
    "signature verification failed: Verify error",
  )
  assert.equal(asError("no").message, "no")
  assert.equal(asError([]).message, "no reason given")
  const error = new Error("cut")
  assert.equal(asError(error), error)
})
