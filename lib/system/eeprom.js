import child_process from "node:child_process"
import { existsSync } from "node:fs"

import {
  CHIP,
  readImage as readImageFrom,
  readSettings,
  writeImage as writeImageTo,
  writeSettings,
} from "./hat-eeprom.js"
import { protectionLeftOff, writeProtection } from "./write-protect.js"

// The HAT ID EEPROM sits on GPIO 0 and 1, which the Pi does not drive as an I2C bus by default:
// this overlay makes them bus 9.
const bus_number = 9
const gpio_write_protect = 26

function addBus() {
  child_process.execFileSync("sudo", [
    "dtoverlay",
    "i2c-gpio",
    "i2c_gpio_sda=0",
    "i2c_gpio_scl=1",
    `bus=${bus_number}`,
  ])
}

// Loading the overlay a second time fails.
function busReady() {
  if (!existsSync(`/dev/i2c-${bus_number}`)) addBus()
}

async function openBus() {
  busReady()
  // Here and not above: a computer that has no such bus takes this file too.
  const { default: i2c } = await import("i2c-bus")
  return i2c.openPromisified(bus_number)
}

export async function isSupported() {
  try {
    const bus = await openBus()
    try {
      return (await bus.scan(CHIP.address)).includes(CHIP.address)
    } finally {
      await bus.close()
    }
  } catch {
    return false
  }
}

/*
 * At the start of the backend: the protection that a write cut short has left
 * off is put back; after one that ended well, it is only set once more. A write
 * waits for the end of it: both take the same line.
 */
let atStart = null
export function protectAtStart() {
  atStart = protectionLeftOff({ line: gpio_write_protect }).then(
    (done) =>
      done &&
      console.log(
        "HAT EEPROM: written since the instrument started, its write protection is set again",
      ),
    // An instrument without this board, or without gpioinfo, starts all the same.
    (error) => console.error(error.message),
  )
  return atStart
}

const unprotect = writeProtection({
  line: gpio_write_protect,
  ready: () => atStart,
})

export async function write(data) {
  const bus = await openBus()
  try {
    cached = await writeSettings(bus, data, { unprotect })
  } finally {
    await bus.close()
  }
}

let reading
let cached
/*
 * null when nothing was ever written in it, as on instruments before the V3. Those who ask while it
 * is being read share that reading. One that failed is not kept.
 */
export async function read() {
  if (cached !== undefined) return structuredClone(cached)

  if (!reading) {
    reading = _read().finally(() => {
      reading = null
    })
  }

  cached = await reading
  return structuredClone(cached)
}

// For the test on the instrument, which puts the same bytes back.
export async function readImage() {
  const bus = await openBus()
  try {
    return await readImageFrom(bus)
  } finally {
    await bus.close()
  }
}

export async function writeImage(image) {
  const bus = await openBus()
  try {
    await writeImageTo(bus, image, { unprotect })
  } finally {
    cached = undefined
    await bus.close()
  }
}

async function _read() {
  const bus = await openBus()
  try {
    return await readSettings(bus)
  } finally {
    await bus.close()
  }
}
