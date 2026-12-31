import assert from "node:assert/strict"
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

import { keptFile } from "./kept-file.js"

async function setUp(t, empty) {
  const dir = await mkdtemp(join(tmpdir(), "kept-"))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const folder = join(dir, "PlanktoScope")
  const path = join(folder, "notes.json")
  const files = async () => (await readdir(folder)).sort()
  return { folder, path, files, file: keptFile(path, empty) }
}

test("what is written is read again, by its owner only, and nothing else is left in the folder", async (t) => {
  const { folder, path, files, file } = await setUp(t)
  assert.equal(await file.read(), null)
  await file.write({ name: "Ana" })
  assert.deepEqual(await file.read(), { name: "Ana" })
  // What a power cut left while another version wrote it
  await writeFile(join(folder, ".notes.new"), "{", { mode: 0o644 })
  await file.write({ name: "Bo" })
  assert.equal((await stat(path)).mode & 0o777, 0o600)
  assert.deepEqual(await files(), ["notes.json"])
})

test("changes that are made together are all kept, and one that fails changes nothing", async (t) => {
  const { file } = await setUp(t, [])
  const add = (word) => file.change((words) => [...words, word])
  const refuse = () =>
    file.change(() => {
      throw new Error("no")
    })
  const done = await Promise.allSettled([
    add("one"),
    refuse(),
    add("two"),
    file.read(),
  ])
  assert.deepEqual(
    done.map(({ status }) => status),
    ["fulfilled", "rejected", "fulfilled", "fulfilled"],
  )
  assert.deepEqual(
    [done[2].value, done[3].value],
    [
      ["one", "two"],
      ["one", "two"],
    ],
  )
})

test("a change that changes nothing writes nothing", async (t) => {
  const { path, file } = await setUp(t, { words: [] })
  await file.write({ words: ["one"] })
  const { ino } = await stat(path)
  await file.change(({ words }) => ({ words: words.filter(Boolean) }))
  assert.equal((await stat(path)).ino, ino)
  await file.change(({ words }) => ({ words: [...words, "two"] }))
  assert.notEqual((await stat(path)).ino, ino)
})

test("what is as empty has no file, and what is empty cannot be spoilt by who reads it", async (t) => {
  const { files, file } = await setUp(t, { words: [] })
  ;(await file.read()).words.push("mine")
  assert.deepEqual(await file.read(), { words: [] })
  await file.write({ words: ["one"] })
  await file.change(() => ({ words: [] }))
  assert.deepEqual(await files(), [])
})

test("a word that an earlier version did not write has its usual value", async (t) => {
  const { file, path, folder } = await setUp(t, { words: [], later: null })
  await mkdir(folder)
  await writeFile(path, '{"words":["one"]}')
  assert.deepEqual(await file.read(), { words: ["one"], later: null })
})

test("a file that is damaged is put aside, counts as none, and is said once, without what it holds", async (t) => {
  const said = t.mock.method(console, "error", () => {})
  for (const [text, empty] of [
    ['{"key":"secret', null],
    ["", null],
    ["null", null],
    ['["secret"]', {}],
    ['{"key":"secret"}', []],
    ["7", null],
  ]) {
    const { file, files, path, folder } = await setUp(t, empty)
    await mkdir(folder)
    await writeFile(path, text)
    const before = said.mock.callCount()
    assert.deepEqual(
      await Promise.all([file.read(), file.read()]),
      [empty, empty],
      text,
    )
    assert.equal(said.mock.callCount(), before + 1, text)
    assert.deepEqual(await files(), ["notes.json.damaged"], text)
    assert.equal(await readFile(`${path}.damaged`, "utf8"), text)
  }
  assert.doesNotMatch(
    JSON.stringify(said.mock.calls.map((call) => call.arguments)),
    /secret/,
  )
})

test("a file that cannot be read is a failure, not an empty one", async (t) => {
  const { file, files, path } = await setUp(t, [])
  await mkdir(path, { recursive: true })
  await assert.rejects(file.read(), { code: "EISDIR" })
  await assert.rejects(
    file.change(() => ["one"]),
    { code: "EISDIR" },
  )
  assert.deepEqual(await files(), ["notes.json"])
})

test("a factory reset leaves nothing on the card, or only what has to stay", async (t) => {
  t.mock.method(console, "error", () => {})
  const { file, files, folder, path } = await setUp(t, { names: [], count: 0 })
  const spoilt = async () => {
    await file.write({ names: ["Ana"], count: 2 })
    await writeFile(path, '{"names":["Ana"')
    await file.read()
    await writeFile(join(folder, ".notes.new"), '{"names":["Ana"')
  }
  await spoilt()
  await file.write({ names: ["Ana"], count: 3 })
  await file.forget(({ count }) => ({ names: [], count }))
  assert.deepEqual(
    [await files(), await file.read()],
    [["notes.json"], { names: [], count: 3 }],
  )
  await spoilt()
  await file.forget()
  assert.deepEqual(await files(), [])
})
