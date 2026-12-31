import child_process from "node:child_process"
import { setTimeout as sleep } from "node:timers/promises"

/*
 * The memory of the HAT is write protected while GPIO 26 is high. To write, a gpioset child holds
 * the line low: `gpioset -t <limit>,0 26=0`, which sets it high again after `limit` and ends. So
 * the protection comes back even when this process dies, unless the child is ended with it, as
 * systemd does with all that a service started: protectionLeftOff() is for the next start.
 *
 * Never `gpioset --daemonize`: its daemon leaves the child that was spawned, which cannot be
 * stopped any more, and the line would stay low until the next start.
 *
 * What this resolves to puts the protection back without waiting for `limit`. A line that is
 * released does not have to keep its value, so it is set high by a second gpioset.
 */
export function writeProtection({
  spawn = child_process.spawn,
  chip = "gpiochip0",
  line = 26,
  limit = 5000,
  settle = 100,
  ready = () => {}, // waited for before the line is taken
} = {}) {
  const { gpioset, protect } = commands({ spawn, chip, line })

  return async function unprotect() {
    await ready()
    const holder = gpioset([`-t${limit},0`, `${line}=0`])
    // gpioset prints nothing once the line is set. When it ends so soon, it could not take it:
    // busy, no chip, or no gpioset.
    const early = await Promise.race([
      holder.exited,
      sleep(settle).then(() => null),
    ])
    if (early) {
      throw new Error(
        `HAT EEPROM: the write protection could not be lifted (gpioset ${describe(early)})`,
      )
    }

    return async () => {
      holder.child.kill("SIGTERM")
      await holder.exited
      await protect()
    }
  }
}

/*
 * Puts back the protection that a write cut short has left off. Resolves to whether it did.
 * gpioinfo only looks, and says of the line:
 *
 *   an input                 untouched since the start, or used for something else by this
 *                            board: left alone
 *   an output that is held   a write is under way: its holder puts it back
 *   an output nobody holds   left by a write. Low or high is not asked: it would take the
 *                            line, and high again changes nothing
 */
export async function protectionLeftOff({
  spawn = child_process.spawn,
  chip = "gpiochip0",
  line = 26,
} = {}) {
  const { run, protect } = commands({ spawn, chip, line })
  const result = await run("gpioinfo", [`${line}`], {
    stdout: "pipe",
    timeout: 5000,
  }).exited
  if (!succeeded(result)) {
    throw new Error(
      `HAT EEPROM: the write protection could not be checked (gpioinfo ${describe(result)})`,
    )
  }
  if (!/\toutput\b/.test(result.stdout) || /\bconsumer=/.test(result.stdout))
    return false
  await protect()
  return true
}

function commands({ spawn, chip, line }) {
  function run(command, args, { stdout = "ignore", ...options } = {}) {
    const child = spawn(command, [`--chip=${chip}`, ...args], {
      stdio: ["ignore", stdout, "pipe"],
      ...options,
    })
    return { child, exited: exitOf(child) }
  }
  const gpioset = (args) => run("gpioset", args)

  async function protect() {
    const result = await gpioset(["-t0", `${line}=1`]).exited
    if (!succeeded(result)) {
      throw new Error(
        `HAT EEPROM: the write protection could not be put back (gpioset ${describe(result)})`,
      )
    }
  }

  return { run, gpioset, protect }
}

function exitOf(child) {
  let stderr = ""
  child.stderr?.on("data", (chunk) => {
    stderr += chunk
  })
  let stdout = ""
  child.stdout?.on("data", (chunk) => {
    stdout += chunk
  })
  return new Promise((resolve) => {
    child.once("error", (error) => resolve({ error, stderr }))
    child.once("close", (code, signal) =>
      resolve({ code, signal, stderr, stdout }),
    )
  })
}

function succeeded({ error, code }) {
  return !error && code === 0
}

function describe({ error, code, signal, stderr }) {
  if (error) return error.message
  const how = signal ? `stopped by ${signal}` : `exited with ${code}`
  return stderr.trim() ? `${how}: ${stderr.trim()}` : how
}
