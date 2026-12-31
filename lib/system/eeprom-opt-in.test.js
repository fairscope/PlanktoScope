import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { test } from "node:test"

/* In another process: here, its own test would be counted with this one. */
test("the EEPROM is written by its test only with PS_ALLOW_EEPROM_WRITE=1", (t) => {
  const env = { ...process.env }
  delete env.PS_ALLOW_EEPROM_WRITE
  delete env.NODE_TEST_CONTEXT
  const file = fileURLToPath(import.meta.resolve("./eeprom.test.js"))
  const output = execFileSync(
    process.execPath,
    ["--test", "--test-reporter=tap", file],
    { env, encoding: "utf8" },
  )
  t.assert.match(
    output,
    /^ok 1 - .+ # SKIP writes the HAT EEPROM: set PS_ALLOW_EEPROM_WRITE=1 /m,
  )
  t.assert.match(output, /^# pass 0$/m)
})
