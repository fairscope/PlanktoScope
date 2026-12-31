import assert from "node:assert/strict"
import { test } from "node:test"

import {
  amount,
  counted,
  decimalsFor,
  durationWords,
  millilitres,
  sizeWords,
  twoFigures,
  writeNumber,
} from "./numbers.js"

test("a number has a comma between thousands, and a point before its decimals", () => {
  assert.deepEqual(
    [10_000, 0.004, "1250", 0, 1 / 3].map((value) => writeNumber(value)),
    ["10,000", "0.004", "1,250", "0", "0.333333"],
  )
  assert.equal(writeNumber(1234.567, 1), "1,234.6")
})

test("what is not known is a dash, never a zero", () => {
  for (const nothing of [null, undefined, "", " ", Number.NaN, "abc"])
    assert.equal(writeNumber(nothing), "—")
})

test("one, or several", () => {
  assert.deepEqual(
    [0, 1, "1", 1014].map((count) => counted(count, "image")),
    ["0 images", "1 image", "1 image", "1,014 images"],
  )
  assert.equal(counted(2, "is", "are"), "2 are")
})

test("an amount keeps its unit on the same line", () => {
  assert.equal(amount(5, "µL"), "5\u00a0µL")
  assert.equal(amount("", "µL"), "—\u00a0µL")
})

test("two figures that count, and the decimals that they take", () => {
  assert.deepEqual(
    [742, 1476, 0.2074, 13, 0].map(twoFigures),
    [740, 1500, 0.21, 13, 0],
  )
  assert.deepEqual(
    [0.0207, 0.207, 2.07, 20.7, 2070, 0].map(decimalsFor),
    [3, 2, 1, 0, 0, 0],
  )
})

test("a volume in mL", () => {
  assert.deepEqual([0.2074, 1, 12.5, 0.0001, 0].map(millilitres), [
    "0.207",
    "1",
    "12.5",
    "0.0001",
    "0",
  ])
})

test("sizes in words", () => {
  assert.deepEqual(
    [
      0, 1, 12_300, 4_600_000, 999_700_000, 1_240_000_000, 9_960_000_000,
      33_400_000_000,
    ].map(sizeWords),
    ["0 kB", "1 kB", "13 kB", "5 MB", "1.0 GB", "1.2 GB", "10 GB", "33 GB"],
  )
})

test("a duration in words, in two units at most", () => {
  const said = {
    "0 s": 0,
    "42 s": 41.6,
    "1 min": 59.5,
    "3 min 40 s": 220,
    "5 min": 300,
    "1 h": 3600,
    "2 h 05 min": 7490,
    "1 day": 86_390,
    "3 days 4 h": 273_600,
  }
  assert.deepEqual(
    Object.values(said).map((s) => durationWords(s).replaceAll("\u00a0", " ")),
    Object.keys(said),
  )
  assert.equal(
    durationWords(220),
    "3\u00a0min 40\u00a0s",
    "a number and its unit stay on one line",
  )
})
