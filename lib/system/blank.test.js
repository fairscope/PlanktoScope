import assert from "node:assert/strict"
import { test } from "node:test"

import { isBlank } from "./blank.js"

test("a field that nobody filled in is blank, a zero is not", () => {
  for (const nothing of [undefined, null, "", "  "])
    assert.equal(isBlank(nothing), true)
  for (const something of [0, "0", false, "a", -1.5])
    assert.equal(isBlank(something), false)
})
