/*
 * Who may call, and what is answered to a call that was not carried out.
 */
import { NoAnswer } from "../../../lib/system/in-time.js"
import { Refusal } from "../../../lib/system/refusal.js"

const ROLE_RANK = { viewer: 0, operator: 1, admin: 2 }

/** The role of the user, as v1 knows it. Every signed-in user is at least a viewer. */
export function roleOf(user) {
  if (!user) return null
  return ROLE_RANK[user.role] === undefined ? "viewer" : user.role
}

export function allows(user, role) {
  if (role === "none") return true
  const own = roleOf(user)
  if (own === null) return false
  return ROLE_RANK[own] >= ROLE_RANK[role]
}

const STATUS = {
  "bad-name": 400,
  "bad-role": 400,
  invalid: 400,
  // Not as the contract writes it: the mistake is in a program.
  malformed: 400,
  "no-setup": 400,
  "not-an-update": 400,
  "refused-password": 400,
  unknown: 400,
  "unknown-channel": 400,
  "weak-password": 400,
  "login-required": 401,
  "wrong-login": 401,
  forbidden: 403,
  "members-only": 403,
  "other-site": 403,
  // Not 401: nobody's session is over.
  "wrong-code": 403,
  "not-found": 404,
  "code-over": 410,
  "out-of-range": 416,
  "confirmation-required": 428,
  "too-many-downloads": 429,
  "too-many-streams": 429,
  "too-many-tries": 429,
  "accounts-unreadable": 500,
  "service-error": 500,
  "bus-down": 503,
  "no-answer": 503,
  "no-value-yet": 503,
  "not-shown": 503,
  unavailable: 503,
  "no-space": 507,
}

/** Of a type of refusal. A 409 is any other one: the call does not go with the state of the instrument. */
export const statusOf = (type) => STATUS[type] ?? 409

const MOST_SAID = 300
const inOneLine = (text) =>
  String(text).replace(/\s+/g, " ").trim().slice(0, MOST_SAID)

/** A refusal with a title of its own; any other one takes that of its call (problemOf()). */
export class ApiProblem extends Refusal {
  name = "ApiProblem"

  constructor(type, title, detail, more) {
    super(type, detail ?? title, more)
    Object.assign(this, { status: statusOf(type), title, detail })
  }

  /** As the contract writes it (schemas/common.json#/$defs/Problem) */
  toJSON() {
    const { type, title, status, detail, more: { said, ...more } = {} } = this
    return {
      type: `/api/v1/problems/${type}`,
      title,
      status,
      ...more,
      ...(detail && { detail }),
      ...(said && { said: inOneLine(said) }),
    }
  }
}

export function sendProblem(res, problem) {
  // For the command log
  if (res.locals) res.locals.problem = problem.more?.said ?? problem.message
  res
    .status(problem.status)
    .type("application/problem+json")
    .send(JSON.stringify(problem))
}

const WHO = {
  operator: "an operator or an administrator",
  admin: "an administrator",
}

export function mustBe(role, user) {
  if (allows(user, role)) return
  if (!user) throw new ApiProblem("login-required", "Sign in first")
  throw new ApiProblem("forbidden", `Only ${WHO[role]} can do this`)
}

export const guard = (role) => (req, res, next) => {
  mustBe(role, req.user)
  next()
}

/** What was asked may have been done, or may still be: the other refusals mean that it was not. */
export const noAnswer = (title, detail) =>
  new ApiProblem("no-answer", title, detail)

const AGAIN = "If this goes on, restart the instrument."
const silence = (reads) =>
  noAnswer(
    "A part of the instrument did not answer",
    reads
      ? `Try again. ${AGAIN}`
      : `It may still have done what was asked: look at the state of the instrument, then try again. ${AGAIN}`,
  )

export const BUS_DOWN = new ApiProblem(
  "bus-down",
  "The instrument's bus is down",
  "Nothing was sent.",
)

/**
 * What is answered to an error. `failed`: what was not done, for one that does not say it. `reads`:
 * its call changes nothing.
 */
export function problemOf(error, { failed, reads = false } = {}) {
  if (error instanceof ApiProblem) return error
  if (error instanceof Refusal)
    return new ApiProblem(
      error.type,
      failed ?? "This was not done",
      error.message,
      error.more,
    )
  if (error instanceof NoAnswer) return silence(reads)
  const text = error?.message ?? String(error)
  if (error?.name === "NotSentError") return BUS_DOWN
  // Of express.json(), for a body that it cannot read
  if (error?.status >= 400 && error.status < 500)
    return Object.assign(
      new ApiProblem("malformed", "The request could not be read"),
      { status: error.status },
    )
  // The one failure that a person can mend
  const full =
    error?.code === "ENOSPC" &&
    "The storage is full: make room in Storage, then try again."
  if (failed)
    return new ApiProblem("service-error", failed, full || "Try again.")
  return new ApiProblem(
    "service-error",
    "The instrument answered with an error",
    full || "Try again; if it happens again, restart the instrument.",
    { said: text },
  )
}
