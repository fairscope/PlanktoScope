/*
 * A small JSON file that the backend keeps for itself. It can name a person, or hold a key: nobody
 * else on the instrument can read it.
 *
 * Whenever the power is cut, it is whole: as it was before a change, or as it is after it once the
 * change has resolved. A file that is damaged all the same is put aside, and counts as none.
 */
import { mkdir, open, readFile, rename, rm } from "node:fs/promises"
import { basename, dirname, join } from "node:path"

import { queue } from "./helpers.js"

/** Waits until the names in a folder, as they are now, are on the card. */
export async function syncFolder(path) {
  const folder = await open(path)
  try {
    await folder.sync()
  } finally {
    await folder.close()
  }
}

const textOf = (content) => JSON.stringify(content, null, 2)

function parsed(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** `empty`, a list, an object or null: what is read without a file. What is equal to it has none. */
export function keptFile(path, empty = null) {
  const folder = dirname(path)
  const next = join(folder, `.${basename(path, ".json")}.new`)
  const aside = `${path}.damaged`
  /* One at a time: a change reads the file, then writes it. */
  const inTurn = queue((work) => work())

  async function load() {
    let text
    try {
      text = await readFile(path, "utf8")
    } catch (error) {
      if (error.code !== "ENOENT") throw error
      return structuredClone(empty)
    }
    const content = parsed(text)
    if (
      content !== null &&
      typeof content === "object" &&
      Array.isArray(content) === Array.isArray(empty)
    ) {
      return Array.isArray(content)
        ? content
        : { ...structuredClone(empty), ...content }
    }
    // Never what is in it.
    console.error(`${path} is damaged: it is now ${aside}`)
    await rename(path, aside)
    return structuredClone(empty)
  }

  async function save(content) {
    await mkdir(folder, { recursive: true })
    if (textOf(content) === textOf(empty)) {
      await Promise.all([path, next].map((one) => rm(one, { force: true })))
    } else {
      const file = await open(next, "w", 0o600)
      try {
        await file.chmod(0o600)
        await file.writeFile(textOf(content))
        await file.sync()
      } finally {
        await file.close()
      }
      await rename(next, path)
    }
    await syncFolder(folder)
  }

  return {
    read: () => inTurn(load),
    write: (content) => inTurn(() => save(content)),

    /** `work(content)` gives what takes its place. Resolves to what is kept then. */
    change: (work) =>
      inTurn(async () => {
        const before = await load()
        const after = await work(before)
        if (textOf(after) !== textOf(before)) await save(after)
        return after
      }),

    /** For a factory reset: nothing is left on the card but what `rest(content)` gives. */
    forget: (rest) =>
      inTurn(async () => {
        const content = rest ? rest(await load()) : empty
        await rm(aside, { force: true })
        await save(content)
      }),
  }
}
