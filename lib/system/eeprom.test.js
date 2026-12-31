import { createHash } from "node:crypto"
import { writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

import * as eeprom from "./eeprom.js"
import { encodeSettings } from "./hat-eeprom.js"

const TEST_UUID = "00000000-0000-4000-8000-000000000887"
const OTHER_UUID = "00000000-0000-4000-8000-000000000888"

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex")

async function whySkipped() {
  if (process.env.PS_ALLOW_EEPROM_WRITE !== "1")
    return "writes the HAT EEPROM: set PS_ALLOW_EEPROM_WRITE=1 to run it on an instrument"
  return (await eeprom.isSupported())
    ? false
    : "no supported EEPROM on this host"
}
// eslint-disable-next-line n/no-top-level-await
const skip = await whySkipped()

/*
 * On an instrument only: it writes the EEPROM of its HAT, then puts the content back. Only the
 * content of the chip is written: a copy with another product_uuid of the same length, then the
 * original. All that could stop the test is checked before; once the copy is written, the original
 * goes back whatever happens, and its sha256 must match. A copy of it is first kept in a file.
 */
test(
  "a modified copy of the chip, then the original back",
  { skip },
  async (t) => {
    const original = await eeprom.readImage()
    const sha_before = sha256(original)
    const copy = join(tmpdir(), `hat-eeprom-${sha_before.slice(0, 12)}.bin`)
    writeFileSync(copy, original)
    t.diagnostic(`original kept in ${copy}, sha256 ${sha_before}`)

    const settings = await eeprom.read()
    t.assert.ok(
      encodeSettings(settings).equals(original),
      "the chip's settings do not encode back to its own bytes: not written",
    )
    const modified = {
      ...settings,
      product_uuid:
        settings.product_uuid === TEST_UUID ? OTHER_UUID : TEST_UUID,
    }
    const modified_image = encodeSettings(modified)
    t.assert.strictEqual(
      modified_image.length,
      original.length,
      "the modified copy changes the length: not written",
    )

    try {
      await eeprom.write(modified)
      t.assert.ok(
        (await eeprom.readImage()).equals(modified_image),
        "the chip does not hold the modified copy",
      )
      t.assert.deepStrictEqual(await eeprom.read(), modified)
    } finally {
      await eeprom.writeImage(original)
      t.assert.strictEqual(
        sha256(await eeprom.readImage()),
        sha_before,
        `the chip differs from the original: put back ${copy}`,
      )
    }
  },
)
