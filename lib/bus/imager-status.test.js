import assert from "node:assert/strict"
import { test } from "node:test"

import {
  endedByAPart,
  isAnswer,
  isImage,
  runAfter,
  storedOf,
  subjectOf,
} from "./imager-status.js"

test("one topic, four subjects", () => {
  assert.equal(subjectOf({ status: "Done", path: "/p" }), "state")
  assert.equal(subjectOf({ status: "Error: missing camera" }), "state")
  assert.equal(
    subjectOf({ type: "progress", path: "/p/1.jpg", current: 1, total: 5 }),
    "image",
  )
  assert.equal(
    subjectOf({ action: "capture", jpeg: "/p.jpg", id: "a" }),
    "capture",
  )
})

test("an error of the camera about its settings is not one of the run", () => {
  for (const status of [
    "Camera settings updated",
    "Error: Shutter speed not valid",
  ])
    assert.equal(subjectOf({ action: "settings", status }), "settings")
})

test("a message that says nothing has no subject", () => {
  for (const message of [
    null,
    undefined,
    "",
    "Done",
    42,
    {},
    { status: 42 },
    { status: null },
  ])
    assert.equal(subjectOf(message), null, JSON.stringify(message))
})

const after = (...said) => said.reduce(runAfter, "none")

test("the state of a run, out of what the imager says", () => {
  assert.equal(after("Started"), "running")
  assert.equal(after("Started", "Paused", "Image 2/3 saved to b.jpg"), "paused")
  assert.equal(after("Started", "Paused", "Resumed"), "running")
  assert.equal(
    after("Image 2/3 saved to b.jpg"),
    "running",
    "joined during a run",
  )
  assert.equal(after("Config updated", undefined), "none")
})

test("a run that ends, in any way, is over", () => {
  const ends = [
    "Done",
    "Interrupted",
    "Dead",
    "Starting up",
    "Ready",
    "Error: missing camera",
    "Image 2/3 WAS NOT CAPTURED! STOPPING THE PROCESS!",
    "Error: the acquisition could not be written on the disk (No space left on device)",
    "Error: the lamp went off during the acquisition",
    "Error: the pump failed during the acquisition (The motor of the pump does not answer)",
  ]
  for (const end of ends)
    assert.equal(after("Started", "Image 1/3 saved to a.jpg", end), "none", end)
  assert.deepEqual(ends.filter(endedByAPart), ends.slice(-2))
})

test("the answer to a command, and the progress of a run, do not end the run", () => {
  const answers = [
    "Busy",
    "Config updated",
    "Configuration message error",
    "Configuration update error: 'x'",
    "Error",
    "Camera settings updated",
    "Error: Shutter speed not valid",
    undefined,
  ]
  for (const answer of answers) {
    assert.equal(after("Started", answer), "running", answer)
    assert.equal(after("Started", "Paused", answer), "paused", answer)
    assert.equal(after("Ready", answer), "none", answer)
  }
})

test("the answer to one command is told from the state of the imager", () => {
  for (const answer of [
    "Busy",
    "Config updated",
    "Error",
    "Configuration message error",
    "Configuration update error: 'x'",
  ])
    assert.equal(isAnswer(answer), true, answer)
  for (const state of [
    "Ready",
    "Started",
    "Done",
    "Dead",
    "Error: missing camera",
    "Image 2/3 saved to b.jpg",
    "",
  ])
    assert.equal(isAnswer(state), false, state)
})

test("the images stored are read out of the statuses that count them, and no other", () => {
  assert.deepEqual(storedOf("Image 12/100 saved to 2026-11-13_21-15-03.jpg"), {
    done: 12,
    of: 100,
  })
  assert.deepEqual(
    storedOf("Image 5/100 WAS NOT CAPTURED! STOPPING THE PROCESS!"),
    { done: 4, of: 100 },
  )
  for (const other of [
    "Image 3/101 skipped",
    "image 3/101 saved to x.jpg",
    "Started",
    "Done",
    "",
    undefined,
    null,
  ])
    assert.equal(storedOf(other), null, String(other))
  assert.equal(isImage("Image 12/100 saved to a.jpg"), true)
  assert.equal(
    isImage("Image 5/100 WAS NOT CAPTURED! STOPPING THE PROCESS!"),
    false,
    "it ends the run",
  )
})
