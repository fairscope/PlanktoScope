import assert from "node:assert/strict"
import { test } from "node:test"

import { capital, listOf, sentences } from "./sentences.js"

test("each part ends with one full stop, and an empty one leaves nothing", () => {
  assert.equal(
    sentences("The pump is turning", "Wait, then try again."),
    "The pump is turning. Wait, then try again.",
  )
  assert.equal(sentences("Did it start?", undefined, "", null), "Did it start?")
  assert.equal(sentences(undefined), "")
})

test("a list of words, and a word that begins a sentence", () => {
  assert.deepEqual(
    [[], ["date"], ["date", "place"], ["project", "date", "place"]].map(listOf),
    ["", "date", "date and place", "project, date and place"],
  )
  assert.deepEqual(["", "the lamp", "ePlankton"].map(capital), [
    "",
    "The lamp",
    "EPlankton",
  ])
})
