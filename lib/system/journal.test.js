import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"

import { $ } from "./exec.js"
import { inShort } from "./journal.js"

test("an error is said without what it quotes", async () => {
  const said = async (work) => inShort(await work().catch((error) => error))
  assert.equal(
    await said(async () => JSON.parse('"key" of ada')),
    "SyntaxError",
  )
  assert.equal(await said(() => readFile("/no/such/file")), "ENOENT")
  assert.match(
    await said(() => $({ input: "a password" })`sh -c ${"cat >&2; exit 3"}`),
    /^Command failed with exit code 3: sh -c [^\n]*$/,
  )
  assert.equal(inShort("late"), "late")
})
