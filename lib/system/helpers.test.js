import { test } from "node:test"
import { cache } from "./helpers.js"
import { setTimeout } from "node:timers/promises"
import { spawn } from "node:child_process"

test("cached sync", async (t) => {
  const fn = t.mock.fn(() => "foo")

  const getFoo = cache(fn)

  t.assert.equal(fn.mock.callCount(), 0)
  t.assert.deepStrictEqual(getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)
  t.assert.deepStrictEqual(getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)

  t.assert.deepStrictEqual(await getFoo(), "foo")
})

test("cached async", async (t) => {
  const fn = t.mock.fn(async () => {
    await setTimeout(500)
    return "foo"
  })

  const getFoo = cache(fn)

  t.assert.equal(fn.mock.callCount(), 0)
  t.assert.deepStrictEqual(await getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)
  t.assert.deepStrictEqual(await getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)

  t.assert.equal(getFoo() instanceof Promise, true)
})

test("cached () => Promise", async (t) => {
  const fn = t.mock.fn(() => {
    return Promise.resolve("foo")
  })

  const getFoo = cache(fn)

  t.assert.equal(fn.mock.callCount(), 0)
  t.assert.deepStrictEqual(await getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)
  t.assert.deepStrictEqual(await getFoo(), "foo")
  t.assert.equal(fn.mock.callCount(), 1)

  t.assert.equal(getFoo() instanceof Promise, true)
})

/*
 * cache() must not leave a rejected promise that nobody holds: Node ends the process, even when the
 * caller handles the failure. That is only seen from outside, so each shape runs in a process of
 * its own; the one that leaks is run too, to see that this test catches it.
 */
const OLD_SHAPE = `
  function cache(fn) {
    let called = false, value
    return function cached(...args) {
      if (called === false) {
        value = fn(...args)
        if (value instanceof Promise) value.then(() => { called = true })
        else called = true
      }
      return value
    }
  }
`

const REJECTING_CALLER = `
  const get = cache(() => Promise.reject(new Error("dbus is not answering")))
  get().catch(() => {})            // the caller does everything right
  setTimeout(() => process.exit(0), 50)
`

function runNode(source) {
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      ["--input-type=module", "-e", source],
      {
        stdio: ["ignore", "pipe", "pipe"],
      },
    )
    let stderr = ""
    child.stderr.on("data", (chunk) => (stderr += chunk))
    child.on("close", (code) => resolve({ code, stderr }))
  })
}

test("cache() does not leak an unhandled rejection (both polarities)", async (t) => {
  const bad = await runNode(OLD_SHAPE + REJECTING_CALLER)
  t.assert.notEqual(
    bad.code,
    0,
    "no verdict was issued: the pre-fix shape no longer dies, so this test cannot tell a fixed cache() from a broken one",
  )
  t.assert.match(bad.stderr, /dbus is not answering/)

  const good = await runNode(
    `import { cache } from ${JSON.stringify(new URL("./helpers.js", import.meta.url).href)}\n` +
      REJECTING_CALLER,
  )
  t.assert.equal(
    good.code,
    0,
    `the shipped cache() still leaks an unhandled rejection:\n${good.stderr}`,
  )
})

test("cache() retries after failure, then caches the first success", async (t) => {
  let attempt = 0
  const fn = t.mock.fn(() => {
    attempt += 1
    return attempt === 1
      ? Promise.reject(new Error("cold"))
      : Promise.resolve(attempt)
  })
  const get = cache(fn)

  await t.assert.rejects(get(), /cold/)
  t.assert.deepStrictEqual(await get(), 2)
  t.assert.deepStrictEqual(await get(), 2)
  t.assert.equal(fn.mock.callCount(), 2)
})
