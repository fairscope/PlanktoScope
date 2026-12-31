import { opendir } from "fs/promises"
import { join } from "path"
import os from "os"

export async function* walk(dir) {
  let fsdir
  try {
    fsdir = await opendir(dir)
  } catch (err) {
    if (err.code !== "ENOENT") throw err
    return
  }

  for await (const d of fsdir) {
    const entry = join(dir, d.name)
    if (d.isDirectory()) yield* walk(entry)
    else if (d.isFile()) yield entry
  }
}

export function cache(fn) {
  let called = false
  let value

  return function cached(...args) {
    if (called === false) {
      value = fn(...args)

      if (value instanceof Promise) {
        // Without the second argument, a call that fails would leave a rejection that nobody holds,
        // which ends the process. It is not kept: the next call tries again.
        value.then(
          () => {
            called = true
          },
          () => {},
        )
      } else {
        called = true
      }
    }

    return value
  }
}

export function queue(fn) {
  let last = Promise.resolve()
  return function queued(...args) {
    const task = last.then(() => fn(...args))
    last = task.catch(() => {})
    return task
  }
}

export async function orNull(read) {
  try {
    return (await read()) ?? null
  } catch {
    return null
  }
}

export function getWiredAddress() {
  const eth0 = os.networkInterfaces()?.eth0 || []
  const addr = eth0.find((a) => a.family === "IPv4")
  return addr?.address || "192.0.2.1"
}
