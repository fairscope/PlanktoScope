/*
 * What was asked is not done, for a reason that a person can read: its message. Any other error is
 * a failure, whose message is for the journal.
 *
 * `type`: the same reason for a program, in a word or a few. It is the last part of the type of the
 * problem that the API answers, and gives its status (backend/src/http/problems.js).
 * `more`: what a program can read besides: `refused`, the names of the fields to correct and never
 * their values; `reason`, a word.
 */
export class Refusal extends Error {
  name = "Refusal"

  constructor(type, message, more) {
    super(message)
    Object.assign(this, { type, more })
  }
}
