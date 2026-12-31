import { observe } from "./mqtt.js"

/** Gives `handler` each message of a topic, for as long as the backend runs. */
export function followAlways(topic, handler, { from = observe } = {}) {
  from(topic).subscribe({
    next: handler,
    error: (error) => console.error(`${topic} is not followed:`, error),
  })
}
