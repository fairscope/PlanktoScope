/** Whether an answer can be published on `topic`: the name of one topic, not a filter. */
export const isAnswerTopic = (topic) =>
  typeof topic === "string" && topic !== "" && !/[+#\0]/.test(topic)
