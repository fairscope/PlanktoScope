import assert from "node:assert/strict"
import test from "node:test"

import { inWorker } from "./in-worker.js"

const code = (text) => `data:text/javascript,${encodeURIComponent(text)}`

test("a function of a file runs in another thread, and gives its answer", async () => {
  const url = code(`import { isMainThread } from "node:worker_threads"
    export const add = async (a, { b }) => ({ sum: a + b, isMainThread })`)
  assert.deepEqual(await inWorker(url, "add", 2, { b: 3 }), {
    sum: 5,
    isMainThread: false,
  })
})

test("what fails there fails here, and so does a thread that ends without an answer", async () => {
  await assert.rejects(
    inWorker(
      code("export const fail = () => { throw new Error('no disk') }"),
      "fail",
    ),
    /no disk/,
  )
  await assert.rejects(
    inWorker(code("export const leave = () => process.exit(3)"), "leave"),
    /without an answer \(3\)/,
  )
  await assert.rejects(
    inWorker(code("export const other = 1"), "missing"),
    TypeError,
  )
})
