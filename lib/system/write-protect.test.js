import { spawn } from "node:child_process"
import { EventEmitter } from "node:events"
import { PassThrough } from "node:stream"
import { suite, test } from "node:test"

import { CHIP, writeImage } from "./hat-eeprom.js"
import { protectionLeftOff, writeProtection } from "./write-protect.js"

/*
 * GPIO 26 and the gpioset command (libgpiod 2), simulated. A line released by its holder keeps its
 * last value (the case where forgetting to set it high again leaves the chip writable).
 * `--daemonize` is refused: its daemon would escape kill().
 *
 * The fake takes the line, or fails, when it is spawned, so the outcome does not depend on how busy
 * the event loop is. As with a real child, "close" is emitted only once stderr has been read to the
 * end, so an error message written at spawn time still reaches the caller.
 */
class Line {
  constructor() {
    this.value = 1
    this.holder = null
    this.output = false // an input, until something sets it
    this.calls = []
  }

  spawn = (command, args) => {
    const child = new EventEmitter()
    child.stderr = new PassThrough()
    child.stdout = new PassThrough()
    child.running = true
    const exit = (code, signal = null, message = "") => {
      if (!child.running) return
      child.running = false
      if (this.holder === child) this.holder = null
      child.stderr.once("end", () => child.emit("close", code, signal))
      child.stderr.end(message)
      child.stdout.end()
    }
    child.kill = (signal) => exit(null, signal)

    this.calls.push([command, ...args])
    // As gpioinfo 2.2.1 of the instrument writes it
    if (command === "gpioinfo") {
      const way = this.output ? "output" : "input"
      child.stdout.write(
        `gpiochip0 26\t"GPIO26"        \t${way}${this.holder ? ' consumer="gpioset"' : ""}\n`,
      )
      exit(0)
      return child
    }
    const [toggle, setting] = args.filter((arg) => !arg.startsWith("--chip"))
    if (command !== "gpioset" || args.includes("--daemonize")) {
      exit(2, null, "refused by the test")
      return child
    }
    if (this.holder) {
      exit(1, null, "unable to request lines: Device or resource busy")
      return child
    }
    this.output = true
    this.value = Number(setting.split("=")[1])
    if (toggle === "-t0") {
      exit(0)
      return child
    }
    // -t<limit>,0: holds the line until stopped, or toggles it after limit
    this.holder = child
    const limit = Number(toggle.slice(2).split(",")[0])
    setTimeout(() => {
      if (!child.running) return
      this.value ^= 1
      exit(0)
    }, limit).unref()
    return child
  }
}

// Keeps the event loop busy, as a full parallel `node --test` run does.
function block(ms) {
  const end = Date.now() + ms
  let now = Date.now()
  while (now < end) now = Date.now()
}

// A 24C32 that stores pages only while the line is low; a broken one fails
// from its second page on.
function chip(line, { broken = false } = {}) {
  const memory = Buffer.alloc(CHIP.size, 0xff)
  let pointer = 0
  let pages = 0
  return {
    memory,
    async i2cWrite(address, length, buffer) {
      pointer = (buffer[0] << 8) | buffer[1]
      const data = buffer.subarray(2, length)
      if (!data.length) return
      if (broken && ++pages > 1) throw new Error("EREMOTEIO")
      if (line.value === 0) data.copy(memory, pointer)
    },
    async i2cRead(address, length, buffer) {
      memory.copy(buffer, 0, pointer, pointer + length)
    },
  }
}

const image = Buffer.from(Array.from({ length: 100 }, (_, i) => i))
const quick = { settle: 5 }

suite("write protection (GPIO 26)", () => {
  test("held low by a gpioset that stays attached, high again after a write", async (t) => {
    const line = new Line()
    const bus = chip(line)
    const unprotect = writeProtection({ spawn: line.spawn, ...quick })

    await writeImage(bus, image, { unprotect })

    t.assert.deepStrictEqual(bus.memory.subarray(0, image.length), image)
    t.assert.strictEqual(line.value, 1)
    t.assert.strictEqual(line.holder, null)
    t.assert.deepStrictEqual(line.calls, [
      ["gpioset", "--chip=gpiochip0", "-t5000,0", "26=0"],
      ["gpioset", "--chip=gpiochip0", "-t0", "26=1"],
    ])
  })

  test("a busy event loop changes nothing", async (t) => {
    const line = new Line()
    const bus = chip(line)
    const spawn = (command, args) => {
      const child = line.spawn(command, args)
      queueMicrotask(() => block(20)) // longer than settle
      return child
    }
    const unprotect = writeProtection({ spawn, ...quick })

    await writeImage(bus, image, { unprotect })

    t.assert.deepStrictEqual(bus.memory.subarray(0, image.length), image)
    t.assert.strictEqual(line.value, 1)
    t.assert.strictEqual(line.holder, null)
  })

  test("high again after a failed write", async (t) => {
    const line = new Line()
    const bus = chip(line, { broken: true })
    const unprotect = writeProtection({ spawn: line.spawn, ...quick })

    await t.assert.rejects(writeImage(bus, image, { unprotect }), /EREMOTEIO/)

    t.assert.strictEqual(line.value, 1)
    t.assert.strictEqual(line.holder, null)
  })

  test("a line it cannot take: nothing is written", async (t) => {
    const line = new Line()
    line.holder = { running: true } // someone else holds GPIO 26
    const bus = chip(line)
    line.value = 0
    const unprotect = writeProtection({ spawn: line.spawn, ...quick })

    await t.assert.rejects(
      writeImage(bus, image, { unprotect }),
      /could not be lifted \(gpioset exited with 1: unable to request lines: Device or resource busy\)/,
    )

    t.assert.ok(bus.memory.subarray(0, image.length).every((b) => b === 0xff))
  })

  test("protection that cannot be put back is an error", async (t) => {
    const line = new Line()
    const bus = chip(line)
    const spawn = (command, args) =>
      line.spawn(command, args.includes("26=1") ? ["--daemonize"] : args)
    const unprotect = writeProtection({ spawn, ...quick })

    await t.assert.rejects(
      writeImage(bus, image, { unprotect }),
      /could not be put back/,
    )
  })

  test("the protection comes back by itself after the limit", async (t) => {
    const line = new Line()
    const unprotect = writeProtection({
      spawn: line.spawn,
      limit: 20,
      ...quick,
    })

    await unprotect() // the caller never calls protect, as if it had died
    t.assert.strictEqual(line.value, 0)
    await new Promise((resolve) => setTimeout(resolve, 40))

    t.assert.strictEqual(line.value, 1)
    t.assert.strictEqual(line.holder, null)
  })
})

const look = ["gpioinfo", "--chip=gpiochip0", "26"]
const high = ["gpioset", "--chip=gpiochip0", "-t0", "26=1"]

suite("the protection, at the start of the backend", () => {
  test("left off by a write that systemd cut short: it is put back", async (t) => {
    const line = new Line()
    await writeProtection({ spawn: line.spawn, ...quick })()
    line.holder.kill("SIGKILL") // systemd ends the child with the backend
    t.assert.strictEqual(line.value, 0, "the line keeps its last value")
    line.calls.length = 0

    t.assert.strictEqual(await protectionLeftOff({ spawn: line.spawn }), true)

    t.assert.strictEqual(line.value, 1)
    t.assert.deepStrictEqual(line.calls, [look, high])
  })

  test("a line that nothing has set since the start is not touched, whatever it reads", async (t) => {
    const line = new Line()
    line.value = 0 // an input pulled low, on a board that uses it for something else

    t.assert.strictEqual(await protectionLeftOff({ spawn: line.spawn }), false)

    t.assert.deepStrictEqual(line.calls, [look])
  })

  test("a write that is under way is left alone", async (t) => {
    const line = new Line()
    const protect = await writeProtection({ spawn: line.spawn, ...quick })()

    t.assert.strictEqual(await protectionLeftOff({ spawn: line.spawn }), false)

    t.assert.strictEqual(line.value, 0, "still open for the write")
    await protect()
    t.assert.strictEqual(line.value, 1)
  })

  test("a write waits for it", async (t) => {
    const line = new Line()
    line.output = true
    line.value = 0
    const ready = protectionLeftOff({ spawn: line.spawn })
    const bus = chip(line)

    await writeImage(bus, image, {
      unprotect: writeProtection({
        spawn: line.spawn,
        ready: () => ready,
        ...quick,
      }),
    })

    t.assert.deepStrictEqual(bus.memory.subarray(0, image.length), image)
    t.assert.deepStrictEqual(line.calls.slice(0, 3), [
      look,
      high,
      ["gpioset", "--chip=gpiochip0", "-t5000,0", "26=0"],
    ])
    t.assert.strictEqual(line.value, 1)
  })

  test("without gpioinfo, or without the chip, it says why and sets nothing", async (t) => {
    await t.assert.rejects(
      protectionLeftOff({
        chip: "none",
        spawn: (_command, _args, options) =>
          spawn("no-such-command", [], options),
      }),
      /could not be checked \(gpioinfo .*ENOENT/,
    )
    await t.assert.rejects(
      protectionLeftOff({
        spawn: (_command, _args, options) =>
          spawn("sh", ["-c", "echo no chip >&2; exit 1"], options),
      }),
      /could not be checked \(gpioinfo exited with 1: no chip\)/,
    )
  })
})
