/*
 * What the bus keeps, for the pages that open later in the same tab.
 *
 * The broker sends what it keeps on a topic once, in answer to a SUBSCRIBE, and a tab subscribes to
 * a topic once: a page that is opened again would know nothing. So the kept message is remembered
 * here, until the next one comes. From then on it is out of date, and the broker does not say what
 * it keeps instead (MQTT 5, 3.3.1.3): it has to be asked again.
 */

/**
 * Only what the broker replays is remembered: a page that opens later must not hear an event that
 * has gone by.
 */
export function rememberRetained(map, topic, raw, message, packet) {
  /* An empty message clears a topic: it must not be remembered either. */
  if (!packet?.retain || String(raw).length === 0) map.delete(topic)
  else map.set(topic, message)
  return map
}

export function mustAskAgain(map, followed, topic) {
  return followed.has(topic) && !map.has(topic)
}

/**
 * The topics that were asked again, and who asked. The answer comes as any other message, and is
 * only for them: an old "Started" would tell the others that something has begun.
 */
export function createReplays() {
  const topics = new Map()

  return {
    /** True when a SUBSCRIBE must be sent; false when one on its way does for this one too */
    ask(topic, handler) {
      const entry = topics.get(topic) ?? {
        due: 0,
        pending: false,
        handlers: new Set(),
      }
      topics.set(topic, entry)
      entry.handlers.add(handler)
      if (entry.pending) return false
      entry.pending = true
      entry.due += 1
      return true
    },

    /** A topic that keeps nothing never answers: its handlers would stay here for ever. */
    forget(topic, handler) {
      topics.get(topic)?.handlers.delete(handler)
    },

    /** What is kept may still come. */
    answered(topic) {
      const entry = topics.get(topic)
      if (entry) entry.pending = false
    },

    /** Who a kept message is for, or null when it is for everybody */
    take(topic) {
      const entry = topics.get(topic)
      if (!entry) return null
      const { handlers } = entry
      entry.handlers = new Set()
      entry.due -= 1
      if (entry.due === 0) topics.delete(topic)
      return handlers
    },

    /** A new connection: everybody hears what is kept. */
    clear() {
      topics.clear()
    },
  }
}
