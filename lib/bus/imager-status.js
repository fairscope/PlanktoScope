/*
 * What the imager says on `status/imager` (controller/imager), and what it means for an
 * acquisition. The pages and the backend read it here, and nowhere else.
 *
 * The bus keeps the state of the imager for whoever comes later. It keeps neither its answers to a
 * command nor the count of each image: the last message alone does not say that a run goes on.
 */

/**
 * What a message is about, or null for one that says nothing:
 *
 *   "state"     the imager and its run, or its answer to a command: { status, … }
 *   "image"     one more is stored: { type, path, current, total }
 *   "settings"  the camera has answered new settings: { action, status, id }
 *   "capture"   the camera has taken one image: { action, jpeg, dng, id }
 */
export function subjectOf(message) {
  const { action, type, status } = message ?? {}
  if (action === "settings" || action === "capture") return action
  if (type === "progress") return "image"
  return typeof status === "string" ? "state" : null
}

const A_PART_FAILED =
  /^Error: the (lamp went off|pump failed) during the acquisition/

/** Whether the lamp or the pump ended a run: it had started, also when it has no image. */
export const endedByAPart = (status) => A_PART_FAILED.test(status)

/** An answer to one command, whoever sent it: it says nothing of the state of the imager. */
export const isAnswer = (status) =>
  /^(Busy|Error|Config updated|Configuration message error|Configuration update error: .*)$/s.test(
    status,
  )

const SAVED = /^Image (\d+)\/(\d+) saved to /
const NOT_TAKEN = /^Image (\d+)\/(\d+) WAS NOT CAPTURED/
/*
 * Those that leave no run. "Starting up" and "Ready" are said once, when the imager starts: it was
 * gone, and its run with it.
 */
const NO_RUN = [
  "Done",
  "Interrupted",
  "Dead",
  "Starting up",
  "Ready",
  "Error: missing camera",
]

/**
 * "running", "paused" or "none", after one more status; `before` when it says nothing of the run.
 */
export function runAfter(before, status) {
  const text = String(status ?? "")
  if (text === "Started" || text === "Resumed") return "running"
  if (text === "Paused") return "paused"
  // The image of the step that was going on when the pause was asked.
  if (SAVED.test(text)) return before === "paused" ? "paused" : "running"
  if (NO_RUN.includes(text) || NOT_TAKEN.test(text) || endedByAPart(text))
    return "none"
  if (text.startsWith("Error: the acquisition could not be written"))
    return "none"
  return before
}

export const isImage = (status) => SAVED.test(status)

/** { done, of }, the images stored, for a status that counts them; null for any other. */
export function storedOf(status) {
  const [, number, of] = SAVED.exec(status) ?? NOT_TAKEN.exec(status) ?? []
  if (number === undefined) return null
  // The fifth is missing: four are stored.
  return {
    done: Number(number) - (NOT_TAKEN.test(status) ? 1 : 0),
    of: Number(of),
  }
}
