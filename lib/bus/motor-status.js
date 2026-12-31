/*
 * What the pump and the focus say on `status/pump` and `status/focus` (controller/motor/moves.py):
 * each move is said Started, then Done or Interrupted.
 */

/** { title, detail }. A move that was stopped is not a failure. */
export const faultIn = (message) =>
  message?.reason === "fault"
    ? {
        title: message.error,
        detail: "Try again, or turn the instrument off and unplug it.",
      }
    : null
