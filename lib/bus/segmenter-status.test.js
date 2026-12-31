import assert from "node:assert/strict"
import { test } from "node:test"

import { isWorking, readSegmenterStatus } from "./segmenter-status.js"

const kindOf = (status) => readSegmenterStatus({ status }).kind

test("each status of the segmenter has its kind", () => {
  assert.equal(kindOf("Ready"), "ready")
  assert.equal(kindOf("Started"), "started")
  assert.equal(kindOf("Calculating flat"), "flat")
  assert.equal(kindOf("Segmenting image 08_00_01.jpg, image 1/100"), "image")
  assert.equal(kindOf("Done"), "done")
  assert.equal(kindOf("Interrupted"), "interrupted")
  assert.equal(
    kindOf("An exception was raised during the segmentation: no space left."),
    "exception",
  )
  assert.equal(kindOf("Dead"), "dead")
})

test("the name of a file ends nothing", () => {
  assert.deepEqual(
    readSegmenterStatus({
      status: "Segmenting image Done, image 3/12, image 4/12",
    }),
    {
      kind: "image",
      status: "Segmenting image Done, image 3/12, image 4/12",
      image: { index: 4, total: 12 },
      noObjects: [],
    },
  )
})

test("anything else is unknown, whatever it is", () => {
  for (const status of ["Busy", "done", "Done.", "", null, undefined, 12, {}])
    assert.equal(kindOf(status), "unknown")
  for (const message of [undefined, null, "Done", {}])
    assert.equal(readSegmenterStatus(message).kind, "unknown")
})

test("a run that is done says where no object was found", () => {
  const folder = "/home/pi/data/img/2026-11-13/S/A"
  assert.deepEqual(
    readSegmenterStatus({ status: "Done", no_objects: [folder] }).noObjects,
    [folder],
  )
  assert.deepEqual(readSegmenterStatus({ status: "Done" }).noObjects, [])
  assert.deepEqual(
    readSegmenterStatus({ status: "Interrupted", no_objects: [folder] })
      .noObjects,
    [],
  )
})

test("it works from its first word to its last", () => {
  const working = [
    "started",
    "flat",
    "image",
    "done",
    "interrupted",
    "exception",
    "dead",
    "ready",
    "unknown",
  ].filter(isWorking)
  assert.deepEqual(working, ["started", "flat", "image"])
})
