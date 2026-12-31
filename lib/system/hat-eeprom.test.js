import { suite, test } from "node:test"
import { readFileSync } from "node:fs"

import {
  CHIP,
  crc16,
  decode,
  encode,
  readImage,
  readSettings,
  writeImage,
  writeSettings,
} from "./hat-eeprom.js"

/*
 * The .eep fixtures were made from the .txt fixtures beside them by eepmake (raspberrypi/utils
 * 7e9cdb55, `eepmake -v1` for the V1 one): the bytes come from Raspberry Pi's own tool, never from
 * a device nor from this module.
 */
function fixture(name, encoding) {
  return readFileSync(
    new URL(import.meta.resolve(`../fixtures/${name}`)),
    encoding,
  )
}

const [LOREM] = fixture("eeprom_settings.txt", "utf8").match(/Lorem[^\\]*/)

/* What eepdump reads in planktoscope_hat_v3.eep */
const HAT_V3 = {
  product_uuid: "2f1f99eb-f799-47dd-aa1f-85274b5be49f",
  product_id: "0x5053",
  product_ver: "0x0001",
  vendor: "FairScope",
  product: "PlanktoScope HAT v3",
  dt_blob: "planktoscope-hat-v3",
  custom_data: [
    "eyJzZXJpYWxfbnVtYmVyIjoiVEVTVC0wMDAwIiwiaGFyZHdhcmVfdmVyc2lvbiI6InYzLjAiLCJlZXByb21fdmVyc2lvbiI6MCwibGVkX29wZXJhdGluZ190aW1lIjozNjAwfQ==",
  ],
}

/*
 * A 24C32 on the bus: 4 KiB, 2-byte addresses, sequential reads, page writes
 * that wrap within their 32-byte page, no answer for a few operations after a
 * page is stored, and writes ignored while the write protection is on.
 */
class Chip {
  constructor(content = Buffer.alloc(0)) {
    this.memory = Buffer.alloc(CHIP.size, 0xff)
    content.copy(this.memory)
    this.pointer = 0
    this.busy = 0
    this.protected = true
    this.pages = []
  }

  answer(address) {
    if (address !== CHIP.address) throw new Error("ENXIO")
    if (this.busy > 0) {
      this.busy--
      throw new Error("EREMOTEIO")
    }
  }

  async i2cWrite(address, length, buffer) {
    this.answer(address)
    this.pointer = ((buffer[0] << 8) | buffer[1]) % CHIP.size
    const data = buffer.subarray(2, length)
    if (!data.length) return { bytesWritten: length, buffer }
    this.pages.push({ at: this.pointer, length: data.length })
    if (!this.protected) {
      const page = this.pointer - (this.pointer % CHIP.pageSize)
      data.forEach((byte, i) => {
        this.memory[page + ((this.pointer - page + i) % CHIP.pageSize)] = byte
      })
    }
    this.busy = 3
    return { bytesWritten: length, buffer }
  }

  async i2cRead(address, length, buffer) {
    this.answer(address)
    for (let i = 0; i < length; i++) {
      buffer[i] = this.memory[this.pointer]
      this.pointer = (this.pointer + 1) % CHIP.size
    }
    return { bytesRead: length, buffer }
  }

  unprotect = async () => {
    this.protected = false
    return () => {
      this.protected = true
    }
  }
}

suite("format", () => {
  test("crc16 is CRC-16/ARC", (t) => {
    t.assert.strictEqual(crc16(Buffer.from("123456789")), 0xbb3d)
  })

  test("HAT+ fixture: decoded, and encoded back to the same bytes", (t) => {
    const eep = fixture("eeprom_settings.eep")
    const settings = decode(eep)

    t.assert.deepStrictEqual(settings, {
      product_uuid: "e5e2fb0f-a6aa-492b-b184-8a0ef5535a20",
      product_id: "0x0000",
      product_ver: "0x0000",
      vendor: "ACME Technology Company",
      product: "Special Sensor Board",
      dt_blob: "acme-sensor",
      custom_data: [
        // eepmake reads the hex digits of "deadbeef c00 1c0d e" as bytes
        Buffer.from("deadbeefc001c0de", "hex"),
        Buffer.from(LOREM),
      ],
    })
    t.assert.deepStrictEqual(encode(settings), eep)
  })

  test("V1 fixture: GPIO map decoded, encoded back to the same bytes", (t) => {
    const eep = fixture("eeprom_v1_settings.eep")
    const settings = decode(eep)

    t.assert.strictEqual(eep[4], 0x01)
    t.assert.deepStrictEqual(settings, {
      product_uuid: "adc6c53c-ad0f-4c6c-9c87-608bbe864979",
      product_id: "0x0000",
      product_ver: "0x0000",
      vendor: "ACME Technology Company",
      product: "Special Sensor Board",
      gpio_drive: 0,
      gpio_slew: 0,
      gpio_hysteresis: 0,
      back_power: 0,
      custom_data: [Buffer.from("deadbeefc001c0de", "hex")],
    })
    t.assert.deepStrictEqual(encode(settings), eep)
  })

  test("PlanktoScope fixture: the data eepdump gave, the same bytes back", (t) => {
    const eep = fixture("planktoscope_hat_v3.eep")
    const settings = decode(eep)

    t.assert.deepStrictEqual(
      { ...settings, custom_data: settings.custom_data.map(String) },
      HAT_V3,
    )
    t.assert.deepStrictEqual(encode(settings), eep)
    t.assert.deepStrictEqual(encode({ ...HAT_V3, current_supply: 0 }), eep)
  })

  test("setgpio lines round-trip on both banks", (t) => {
    const settings = {
      product_uuid: "2f1f99eb-f799-47dd-aa1f-85274b5be49f",
      product_id: "0x0001",
      product_ver: "0x0002",
      vendor: "V",
      product: "P",
      gpio_drive: 3,
      gpio_slew: 1,
      gpio_hysteresis: 2,
      back_power: 1,
      setgpio: ["4 OUTPUT UP", "27 ALT5 NONE", "30 ALT0 DOWN"],
      bank1_gpio_drive: 1,
      bank1_gpio_slew: 2,
      bank1_gpio_hysteresis: 1,
    }
    t.assert.deepStrictEqual(decode(encode(settings)), settings)
  })

  test("a nil UUID becomes a random version 4 UUID, as in eepmake", (t) => {
    const settings = decode(
      encode({
        product_uuid: "00000000-0000-0000-0000-000000000000",
        product_id: "0x0000",
        product_ver: "0x0000",
        vendor: "V",
        product: "P",
      }),
    )
    t.assert.match(
      settings.product_uuid,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    )
  })

  test("current_supply: an atom when not zero, none when zero", (t) => {
    const base = decode(fixture("planktoscope_hat_v3.eep"))
    t.assert.deepStrictEqual(
      encode({ ...base, current_supply: 0 }),
      fixture("planktoscope_hat_v3.eep"),
    )
    t.assert.strictEqual(
      decode(encode({ ...base, current_supply: 5000 })).current_supply,
      5000,
    )
  })

  test("a chip never written holds no settings", (t) => {
    t.assert.strictEqual(decode(Buffer.alloc(CHIP.size, 0xff)), null)
  })

  test("a damaged image throws instead of giving partial data", (t) => {
    const eep = fixture("planktoscope_hat_v3.eep")

    const flipped = Buffer.from(eep)
    flipped[40] ^= 0x01
    t.assert.throws(() => decode(flipped), /atom 0 fails its CRC/)

    t.assert.throws(() => decode(eep.subarray(0, 100)), /header says 247/)

    const renumbered = Buffer.from(eep)
    renumbered.writeUInt16LE(5, 14)
    t.assert.throws(() => decode(renumbered), /atom 0 is numbered 5/)
  })

  test("values the format cannot hold are refused", (t) => {
    const base = decode(fixture("planktoscope_hat_v3.eep"))
    t.assert.throws(
      () => encode({ ...base, product_id: "0x10000" }),
      /product_id/,
    )
    t.assert.throws(() => encode({ ...base, vendor: 'A "quote"' }), /vendor/)
    t.assert.throws(() => encode({ ...base, product_uuid: "nope" }), /uuid/)
    t.assert.throws(
      () => encode({ ...base, custom_data: [Buffer.alloc(CHIP.size)] }),
      /do not fit/,
    )
  })
})

suite("chip", () => {
  test("write: page by page, protection lifted, then read back", async (t) => {
    const chip = new Chip()
    const eep = fixture("eeprom_settings.eep")

    const back = await writeImage(chip, eep, { unprotect: chip.unprotect })

    t.assert.deepStrictEqual(back, eep)
    t.assert.deepStrictEqual(chip.memory.subarray(0, eep.length), eep)
    t.assert.strictEqual(chip.protected, true)
    for (const { at, length } of chip.pages) {
      t.assert.ok(
        (at % CHIP.pageSize) + length <= CHIP.pageSize,
        `a write from byte ${at} crosses a page`,
      )
    }
    t.assert.deepStrictEqual(await readImage(chip), eep)
  })

  test("write: a chip that keeps nothing fails the read-back", async (t) => {
    const chip = new Chip()
    await t.assert.rejects(
      writeImage(chip, fixture("eeprom_settings.eep"), {
        unprotect: async () => () => {}, // protection left on
      }),
      /read-back differs from what was written, from byte 0/,
    )
  })

  test("write: the protection goes back on when the write fails", async (t) => {
    const chip = new Chip()
    chip.i2cWrite = async () => {
      throw new Error("bus gone")
    }
    await t.assert.rejects(
      writeImage(chip, fixture("eeprom_settings.eep"), {
        unprotect: chip.unprotect,
      }),
      /bus gone/,
    )
    t.assert.strictEqual(chip.protected, true)
  })

  test("read: only the length the header gives", async (t) => {
    const chip = new Chip(fixture("planktoscope_hat_v3.eep"))
    t.assert.deepStrictEqual(
      await readImage(chip),
      fixture("planktoscope_hat_v3.eep"),
    )
    t.assert.strictEqual(await readSettings(new Chip()), null)
  })

  test("PlanktoScope settings: custom_data as JSON in base64", async (t) => {
    const chip = new Chip(fixture("planktoscope_hat_v3.eep"))
    const settings = await readSettings(chip)
    t.assert.deepStrictEqual(settings.custom_data, {
      serial_number: "TEST-0000",
      hardware_version: "v3.0",
      eeprom_version: 0,
      led_operating_time: 3600,
    })

    // As the backend counts the time of the lamp: read, add, write.
    settings.custom_data.led_operating_time += 60
    const back = await writeSettings(chip, settings, {
      unprotect: chip.unprotect,
    })
    t.assert.strictEqual(back.custom_data.led_operating_time, 3660)
    t.assert.deepStrictEqual(await readSettings(chip), back)

    // Written back unchanged, the bytes are the fixture's again.
    back.custom_data.led_operating_time = 3600
    await writeSettings(chip, back, { unprotect: chip.unprotect })
    t.assert.deepStrictEqual(
      await readImage(chip),
      fixture("planktoscope_hat_v3.eep"),
    )
  })
})
