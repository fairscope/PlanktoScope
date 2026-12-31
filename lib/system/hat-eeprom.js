// The Raspberry Pi HAT ID EEPROM, read and written directly.
//
// Binary format: https://github.com/raspberrypi/hats (eeprom-format.md), as written by eepmake and
// read by eepdump in https://github.com/raspberrypi/utils/tree/master/eeptools. The object this
// module returns has the same keys and values as the text that eepdump prints, so the callers see
// the same data as with the eeptools commands.
//
// The chip is a 24C32 (4 KiB, 32-byte pages, 2-byte addresses). The chip functions take an I2C bus
// with the promise API of i2c-bus (`i2cWrite`, `i2cRead`), so the tests run them against a
// simulated chip.

import crypto from "node:crypto"

const SIGNATURE = Buffer.from("R-Pi", "latin1")
const HEADER_SIZE = 12
const ATOM_HEADER_SIZE = 8
const CRC_SIZE = 2

const VERSION_HAT_V1 = 0x01
const VERSION_HAT_PLUS = 0x02

const ATOM_VENDOR = 0x0001
const ATOM_GPIO = 0x0002
const ATOM_DT = 0x0003
const ATOM_CUSTOM = 0x0004
const ATOM_GPIO_BANK1 = 0x0005
const ATOM_POWER_SUPPLY = 0x0006

const GPIO_BANK0_COUNT = 28
const GPIO_BANK1_COUNT = 18

// Bit values of the pin function, in the order eepdump names them.
const FUNCTIONS = {
  INPUT: 0,
  OUTPUT: 1,
  ALT0: 4,
  ALT1: 5,
  ALT2: 6,
  ALT3: 7,
  ALT4: 3,
  ALT5: 2,
}
const PULLS = ["DEFAULT", "UP", "DOWN", "NONE"]

// Keys that only exist in the V1 format (GPIO map atoms).
const V1_KEYS = [
  "gpio_drive",
  "gpio_slew",
  "gpio_hysteresis",
  "back_power",
  "setgpio",
  "bank1_gpio_drive",
  "bank1_gpio_slew",
  "bank1_gpio_hysteresis",
]

export const CHIP = {
  address: 0x50,
  size: 4096,
  pageSize: 32,
}

// CRC-16/ARC (polynomial 0x8005, reflected), the one eeplib.c computes.
export function crc16(bytes) {
  let crc = 0
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xa001 : crc >>> 1
    }
  }
  return crc
}

/*
 * bytes -> settings, the keys eepdump prints, or null for a chip that was never
 * written (no "R-Pi" signature). Any other defect (truncated image, wrong atom
 * count, bad CRC) throws: eepdump only warned, and the callers then wrote
 * whatever it had printed back.
 */
export function decode(bytes) {
  bytes = Buffer.from(bytes)
  if (bytes.length < HEADER_SIZE || !bytes.subarray(0, 4).equals(SIGNATURE)) {
    return null
  }

  const version = bytes[4]
  if (version !== VERSION_HAT_V1 && version !== VERSION_HAT_PLUS) {
    throw new Error(`HAT EEPROM: unknown format version 0x${hex(version, 2)}`)
  }
  const numatoms = bytes.readUInt16LE(6)
  const eeplen = bytes.readUInt32LE(8)
  if (eeplen > bytes.length) {
    throw new Error(
      `HAT EEPROM: header says ${eeplen} bytes, only ${bytes.length} read`,
    )
  }

  const settings = {}
  let offset = HEADER_SIZE
  for (let count = 0; count < numatoms; count++) {
    if (offset + ATOM_HEADER_SIZE + CRC_SIZE > eeplen) {
      throw new Error(`HAT EEPROM: atom ${count} runs past the end`)
    }
    const type = bytes.readUInt16LE(offset)
    const atomCount = bytes.readUInt16LE(offset + 2)
    const dlen = bytes.readUInt32LE(offset + 4)
    const end = offset + ATOM_HEADER_SIZE + dlen
    if (atomCount !== count) {
      throw new Error(`HAT EEPROM: atom ${count} is numbered ${atomCount}`)
    }
    if (dlen < CRC_SIZE || end > eeplen) {
      throw new Error(`HAT EEPROM: atom ${count} runs past the end`)
    }
    const crc = bytes.readUInt16LE(end - CRC_SIZE)
    if (crc16(bytes.subarray(offset, end - CRC_SIZE)) !== crc) {
      throw new Error(`HAT EEPROM: atom ${count} fails its CRC`)
    }
    decodeAtom(
      settings,
      type,
      bytes.subarray(offset + ATOM_HEADER_SIZE, end - CRC_SIZE),
    )
    offset = end
  }

  return settings
}

function decodeAtom(settings, type, data) {
  switch (type) {
    case ATOM_VENDOR: {
      const vslen = data[20]
      const pslen = data[21]
      settings.product_uuid = uuidFromBytes(data.subarray(0, 16))
      settings.product_id = `0x${hex(data.readUInt16LE(16), 4)}`
      settings.product_ver = `0x${hex(data.readUInt16LE(18), 4)}`
      settings.vendor = data.toString("latin1", 22, 22 + vslen)
      settings.product = data.toString("latin1", 22 + vslen, 22 + vslen + pslen)
      return
    }
    case ATOM_GPIO:
      return decodeGpio(settings, data, "", 0, GPIO_BANK0_COUNT)
    case ATOM_GPIO_BANK1:
      return decodeGpio(
        settings,
        data,
        "bank1_",
        GPIO_BANK0_COUNT,
        GPIO_BANK1_COUNT,
      )
    case ATOM_DT:
      settings.dt_blob = isSimpleString(data)
        ? data.toString("latin1")
        : Buffer.from(data)
      return
    case ATOM_CUSTOM:
      settings.custom_data ??= []
      settings.custom_data.push(Buffer.from(data))
      return
    case ATOM_POWER_SUPPLY:
      settings.current_supply = data.readUInt32LE(0)
      return
    default:
      throw new Error(`HAT EEPROM: unknown atom type 0x${hex(type, 4)}`)
  }
}

function decodeGpio(settings, data, prefix, first, count) {
  const flags = data[0]
  settings[`${prefix}gpio_drive`] = flags & 0x0f
  settings[`${prefix}gpio_slew`] = (flags >> 4) & 0x03
  settings[`${prefix}gpio_hysteresis`] = (flags >> 6) & 0x03
  if (!prefix) settings.back_power = data[1]
  for (let i = 0; i < count; i++) {
    const pin = data[2 + i]
    if (!(pin & 0x80)) continue
    const fn = Object.keys(FUNCTIONS).find((k) => FUNCTIONS[k] === (pin & 7))
    settings.setgpio ??= []
    settings.setgpio.push(`${first + i} ${fn} ${PULLS[(pin >> 5) & 3]}`)
  }
}

/*
 * settings -> bytes, atom for atom as eepmake writes them: vendor, GPIO bank 0, DT overlay, custom
 * data, GPIO bank 1, power supply. The format is HAT+ unless the settings carry a GPIO map, which
 * only the V1 format has (a chip read in V1 is written back in V1). As in eepmake, a nil UUID
 * becomes a random one and a zero current_supply writes no atom.
 * custom_data entries are Buffers or strings (written as their bytes).
 */
export function encode(settings) {
  const v1 = V1_KEYS.some((key) => settings[key] !== undefined)
  const atoms = [[ATOM_VENDOR, encodeVendor(settings)]]

  if (v1) atoms.push([ATOM_GPIO, encodeGpio(settings, "", 0, GPIO_BANK0_COUNT)])

  if (settings.dt_blob !== undefined) {
    const dt = toBytes(settings.dt_blob, "dt_blob")
    if (!v1 && !/^[a-z0-9]/i.test(dt.toString("latin1"))) {
      throw new Error("HAT EEPROM: dt_blob must be the name of an overlay")
    }
    atoms.push([ATOM_DT, dt])
  }

  for (const custom of settings.custom_data ?? []) {
    atoms.push([ATOM_CUSTOM, toBytes(custom, "custom_data")])
  }

  if (
    V1_KEYS.some((k) => k.startsWith("bank1_") && settings[k] !== undefined)
  ) {
    atoms.push([
      ATOM_GPIO_BANK1,
      encodeGpio(settings, "bank1_", GPIO_BANK0_COUNT, GPIO_BANK1_COUNT),
    ])
  }

  if (settings.current_supply) {
    if (v1) throw new Error("HAT EEPROM: current_supply needs the HAT+ format")
    const data = Buffer.alloc(4)
    data.writeUInt32LE(
      integer(settings.current_supply, "current_supply", 2 ** 32),
    )
    atoms.push([ATOM_POWER_SUPPLY, data])
  }

  const parts = atoms.map(([type, data], count) => {
    const atom = Buffer.alloc(ATOM_HEADER_SIZE + data.length + CRC_SIZE)
    atom.writeUInt16LE(type, 0)
    atom.writeUInt16LE(count, 2)
    atom.writeUInt32LE(data.length + CRC_SIZE, 4)
    data.copy(atom, ATOM_HEADER_SIZE)
    atom.writeUInt16LE(
      crc16(atom.subarray(0, -CRC_SIZE)),
      atom.length - CRC_SIZE,
    )
    return atom
  })

  const header = Buffer.alloc(HEADER_SIZE)
  SIGNATURE.copy(header, 0)
  header[4] = v1 ? VERSION_HAT_V1 : VERSION_HAT_PLUS
  header.writeUInt16LE(parts.length, 6)
  const image = Buffer.concat([header, ...parts])
  image.writeUInt32LE(image.length, 8)

  if (image.length > CHIP.size) {
    throw new Error(
      `HAT EEPROM: ${image.length} bytes do not fit in ${CHIP.size}`,
    )
  }
  return image
}

function encodeVendor(settings) {
  const vendor = vendorString(settings.vendor, "vendor")
  const product = vendorString(settings.product, "product")
  const data = Buffer.alloc(22 + vendor.length + product.length)
  uuidToBytes(settings.product_uuid).copy(data, 0)
  data.writeUInt16LE(integer(settings.product_id, "product_id", 2 ** 16), 16)
  data.writeUInt16LE(integer(settings.product_ver, "product_ver", 2 ** 16), 18)
  data[20] = vendor.length
  data[21] = product.length
  vendor.copy(data, 22)
  product.copy(data, 22 + vendor.length)
  return data
}

function encodeGpio(settings, prefix, first, count) {
  const data = Buffer.alloc(2 + count)
  data[0] =
    (integer(settings[`${prefix}gpio_drive`] ?? 0, "gpio_drive", 16) & 0x0f) |
    ((integer(settings[`${prefix}gpio_slew`] ?? 0, "gpio_slew", 4) & 3) << 4) |
    ((integer(settings[`${prefix}gpio_hysteresis`] ?? 0, "gpio_hysteresis", 4) &
      3) <<
      6)
  if (!prefix) data[1] = integer(settings.back_power ?? 0, "back_power", 4)
  for (const line of settings.setgpio ?? []) {
    const [gpio, fn, pull] = String(line).trim().split(/\s+/)
    const index = Number(gpio) - first
    if (index < 0 || index >= count) continue // the other bank's pin
    if (!(fn in FUNCTIONS) || !PULLS.includes(pull)) {
      throw new Error(`HAT EEPROM: bad setgpio "${line}"`)
    }
    data[2 + index] = 0x80 | (PULLS.indexOf(pull) << 5) | FUNCTIONS[fn]
  }
  return data
}

/*
 * The UUID is stored as four little-endian 32-bit words, least significant
 * first: on the chip, its 16 bytes in reverse order.
 */
function uuidFromBytes(bytes) {
  const h = Buffer.from(bytes).reverse().toString("hex")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

function uuidToBytes(uuid) {
  let h = String(uuid ?? "").replaceAll("-", "")
  if (!/^[0-9a-f]{32}$/i.test(h)) {
    throw new Error(`HAT EEPROM: bad product_uuid "${uuid}"`)
  }
  if (/^0+$/.test(h)) h = crypto.randomUUID().replaceAll("-", "")
  return Buffer.from(h, "hex").reverse()
}

function vendorString(value, key) {
  const bytes = Buffer.from(String(value ?? ""), "latin1")
  if (bytes.length > 255 || !isSimpleString(bytes)) {
    throw new Error(`HAT EEPROM: ${key} must be up to 255 printable characters`)
  }
  return bytes
}

// eepdump prints a value between quotes on one line when it is this.
function isSimpleString(bytes) {
  return bytes.every((c) => c >= 0x20 && c < 0x7f && c !== 0x22)
}

function toBytes(value, key) {
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    return Buffer.from(value)
  }
  if (typeof value === "string") return Buffer.from(value, "utf8")
  throw new Error(`HAT EEPROM: ${key} must be bytes or a string`)
}

function integer(value, key, limit) {
  const n = typeof value === "string" ? Number(value.trim()) : value
  if (!Number.isInteger(n) || n < 0 || n >= limit) {
    throw new Error(`HAT EEPROM: bad ${key} "${value}"`)
  }
  return n
}

function hex(n, width) {
  return n.toString(16).padStart(width, "0")
}

/*
 * The chip does not answer while it stores a page (up to 10 ms on a 24C32):
 * each bus operation is tried again for a while before it counts as failed.
 */
async function retry(operation, { attempts = 50, delay = 1 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await operation()
    } catch (error) {
      if (attempt >= attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

function addressBytes(offset) {
  return Buffer.from([(offset >> 8) & 0xff, offset & 0xff])
}

async function readBytes(bus, offset, length, { address = CHIP.address } = {}) {
  const out = Buffer.alloc(length)
  for (let done = 0; done < length; done += CHIP.pageSize) {
    const n = Math.min(CHIP.pageSize, length - done)
    const chunk = Buffer.alloc(n)
    await retry(async () => {
      await bus.i2cWrite(address, 2, addressBytes(offset + done))
      await bus.i2cRead(address, n, chunk)
    })
    chunk.copy(out, done)
  }
  return out
}

export async function readImage(bus, options) {
  const header = await readBytes(bus, 0, HEADER_SIZE, options)
  if (!header.subarray(0, 4).equals(SIGNATURE)) return header
  const eeplen = header.readUInt32LE(8)
  if (eeplen < HEADER_SIZE || eeplen > CHIP.size) {
    throw new Error(`HAT EEPROM: header gives a length of ${eeplen} bytes`)
  }
  return readBytes(bus, 0, eeplen, options)
}

/*
 * Writes the image page by page (a write must not cross a 32-byte page: the chip would wrap within
 * the page), with the write protection lifted only for the time of the write, then reads every byte
 * back once the protection is on again. A difference throws: the chip did not keep what was sent.
 * Resolves to the bytes read back.
 *
 * `unprotect` lifts the protection and resolves to a function that puts it back.
 */
export async function writeImage(bus, image, { unprotect, address } = {}) {
  const options = { address: address ?? CHIP.address }
  const protect = unprotect ? await unprotect() : () => {}
  try {
    for (let offset = 0; offset < image.length;) {
      const n = Math.min(
        CHIP.pageSize - (offset % CHIP.pageSize),
        image.length - offset,
      )
      const message = Buffer.concat([
        addressBytes(offset),
        image.subarray(offset, offset + n),
      ])
      await retry(() => bus.i2cWrite(options.address, message.length, message))
      offset += n
    }
  } finally {
    await protect()
  }

  const back = await readBytes(bus, 0, image.length, options)
  const at = back.findIndex((byte, i) => byte !== image[i])
  if (at >= 0) {
    throw new Error(
      `HAT EEPROM: read-back differs from what was written, from byte ${at}`,
    )
  }
  return back
}

/*
 * The PlanktoScope keeps one custom data atom: its custom_data object (serial_number,
 * hardware_version, eeprom_version, led_operating_time) as JSON, in base64.
 */
export async function readSettings(bus) {
  return fromImage(await readImage(bus))
}

function fromImage(image) {
  const settings = decode(image)
  const [first] = settings?.custom_data ?? []
  if (first) {
    settings.custom_data = JSON.parse(
      Buffer.from(first.toString("latin1"), "base64").toString("utf8"),
    )
  }
  return settings
}

export function encodeSettings(data) {
  const settings = structuredClone(data)
  if (data.custom_data) {
    settings.custom_data = [
      Buffer.from(JSON.stringify(data.custom_data), "utf8").toString("base64"),
    ]
  }
  return encode(settings)
}

export async function writeSettings(bus, data, { unprotect } = {}) {
  return fromImage(await writeImage(bus, encodeSettings(data), { unprotect }))
}
