import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { readFile } from "node:fs/promises"
import { test } from "node:test"

import { SCHEMA_FILES, contractFile, schemaFile } from "./contract.js"
import { validator } from "./validate.js"

test("every shape that the contract names exists, and every shape is named", async () => {
  const all = Object.fromEntries(
    await Promise.all(
      SCHEMA_FILES.map(async (file) => [file, await schemaFile(file)]),
    ),
  )
  const seen = new Set()
  function walk(value, here) {
    if (value === null || typeof value !== "object") return
    for (const [key, inner] of Object.entries(value)) {
      if (key !== "$ref") {
        walk(inner, here)
        continue
      }
      const found = /^(?:(?:schemas\/)?(\w+\.json))?#\/\$defs\/(\w+)$/.exec(
        inner,
      )
      if (!found) continue
      const file = found[1] ?? here
      const shape = all[file]?.$defs[found[2]]
      assert.ok(shape, inner)
      const name = `${file} ${found[2]}`
      if (seen.has(name)) continue
      seen.add(name)
      walk(shape, file)
    }
  }
  walk(await contractFile("openapi.yaml"))
  walk(await contractFile("asyncapi.yaml"))
  const defined = SCHEMA_FILES.flatMap((file) =>
    Object.keys(all[file].$defs).map((name) => `${file} ${name}`),
  )
  assert.deepEqual([...seen].sort(), defined.sort())
})

test("git does not ignore a file of the contract", (t) => {
  // schemas/config.json has the name of a file that .gitignore hides.
  for (const file of SCHEMA_FILES) {
    const { status, error } = spawnSync(
      "git",
      ["ls-files", "--error-unmatch", `api/v1/schemas/${file}`],
      {
        cwd: new URL("../../../", import.meta.url),
      },
    )
    if (error || status === 128) return t.skip("not a git checkout")
    assert.equal(status, 0, `${file} is not in the repository`)
  }
})

test("the default settings of every version have the shapes of the contract", async () => {
  const read = async (file) =>
    JSON.parse(
      await readFile(
        new URL(`../../../default-configs/${file}.json`, import.meta.url),
        "utf8",
      ),
    )
  const check = (shape, value) =>
    assert.equal(
      validator(`schemas/config.json#/$defs/${shape}`)(value),
      null,
      shape,
    )
  for (const version of ["v2.5", "v2.6", "v3.0"]) {
    check("SoftwareConfig", await read(`${version}.config`))
    check("HardwareConfig", await read(`${version}.hardware`))
  }
  check("Calibration", await read("calibration"))
  check("WhiteBalance", {
    user_calibrated: { red: 2.06, blue: 1.43, led_intensity: 0.37 },
  })
})
