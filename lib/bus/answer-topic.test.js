import { test } from "node:test"
import assert from "node:assert/strict"

import { isAnswerTopic } from "./answer-topic.js"

test("an answer goes to the name of one topic", () => {
  for (const topic of ["config/hardware/read/123/response", "answer"])
    assert.equal(isAnswerTopic(topic), true, topic)
  for (const topic of [undefined, null, "", "a/#", "#", "a/+/b", "+", "a\0b"])
    assert.equal(isAnswerTopic(topic), false, String(topic))
})
