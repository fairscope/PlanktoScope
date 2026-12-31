/*
 * How a call comes in and is answered: the role, the body against the contract, the order of its
 * page, the confirmation, the command log. What a call does is a function of the request, that
 * returns its answer. Whatever is thrown on the way is answered by answerError(), the last of the
 * router.
 */
import express from "express"

import { inShort } from "../../../lib/system/journal.js"
import { Refusal } from "../../../lib/system/refusal.js"

import {
  clientOf,
  createCommandLog,
  createConfirmations,
  cutText,
  knownFields,
  logParameters,
  outcomeOf,
} from "./commands.js"
import { contractFile } from "./contract.js"
import { createOrder } from "./order.js"
import {
  ApiProblem,
  BUS_DOWN,
  guard,
  problemOf,
  roleOf,
  sendProblem,
} from "./problems.js"
import { validator } from "./validate.js"

export const ACCEPTED = { status: 202, body: { accepted: true } }

/* As the router writes a path of the contract */
const routeOf = (path) => path.replace(/\{(\w+)\}/g, ":$1")

const schemaOf = (part) => part?.content?.["application/json"]?.schema?.$ref
const fieldsOf = (ref) => (ref ? knownFields(ref) : new Map())
const holdsSecret = (fields) => [...fields.values()].includes(true)

/* The calls of openapi.yaml, by "METHOD /path" */
const OPERATIONS = new Map()
for (const [path, calls] of Object.entries(
  (await contractFile("openapi.yaml")).paths,
)) {
  for (const [method, op] of Object.entries(calls)) {
    const body = schemaOf(op.requestBody)
    const fields = fieldsOf(body)
    OPERATIONS.set(`${method.toUpperCase()} ${path}`, {
      operationId: op.operationId,
      reads: method === "get",
      role: op["x-planktoscope-role"] ?? "admin",
      confirmed: op["x-planktoscope-destructive"] === true,
      bodyNeeded: op.requestBody?.required === true,
      body,
      fields,
      isPrivate:
        holdsSecret(fields) ||
        holdsSecret(fieldsOf(schemaOf(op.responses["200"]))),
    })
  }
}

function operationOf(call) {
  const op = OPERATIONS.get(call)
  if (!op) throw new Error(`not in openapi.yaml: ${call}`)
  return op
}

/**
 * Why the contract refuses this body of a call, "METHOD /path", as validator() says it, or null. For
 * a call that the instrument makes to itself, and that this software has not written.
 */
export function refusalOf(call, body) {
  const { body: ref } = OPERATIONS.get(call)
  return ref ? validator(ref)(body) : null
}

/** Why a call was not carried out. The journal has it too when it is a failure and not a refusal. */
function whyNot(error, { op, failed, path = op.operationId }) {
  const problem = problemOf(error, { failed, reads: op?.reads })
  // The bus says by itself, once, that it is down.
  if (
    !(error instanceof Refusal) &&
    problem !== BUS_DOWN &&
    problem.status >= 500
  ) {
    // An error can repeat what its call was given, or was to answer.
    console.error(`api v1 ${path}:`, op?.isPrivate ? inShort(error) : error)
  }
  return problem
}

export function answerError(error, req, res, next) {
  // Of an answer that began, the connection is cut: nobody must take it for a whole one.
  if (res.headersSent) return next(error)
  const { op, failed } = res.locals
  sendProblem(
    res,
    whyNot(error, { op, failed, path: op?.operationId ?? req.path }),
  )
}

/** Refuses a body that is not in the contract. */
function bodyOf({ body: ref, bodyNeeded }) {
  const check = validator(ref)
  return (req, res, next) => {
    const body = req.body ?? {}
    const wrong =
      !bodyNeeded && Object.keys(body).length === 0 ? null : check(body)
    if (wrong)
      throw new ApiProblem(
        "malformed",
        "The request body is not valid",
        wrong.says,
        { refused: wrong.refused },
      )
    next()
  }
}

/** For answerError() */
const known = (op, failed) => (req, res, next) => {
  Object.assign(res.locals, { op, failed })
  next()
}

export function createDoor({
  router,
  cache,
  commandLog = createCommandLog({ path: null }),
  isBusUp,
  confirmations = createConfirmations(),
}) {
  const json = express.json({ limit: "64kb" })
  const calls = new Map()

  /**
   * Written once the answer is known, also when the caller has left. A call without a login did
   * nothing, and is not in the log.
   */
  function logged(op) {
    return (req, res, next) => {
      const started = Date.now()
      const end = res.end
      res.end = function (...args) {
        res.end = end
        write()
        return end.apply(this, args)
      }
      function write() {
        if (!req.user) return
        const status = res.statusCode
        const result = { status, outcome: outcomeOf(status) }
        if (res.locals.problem) result.detail = cutText(res.locals.problem, 500)
        commandLog
          .add({
            at: new Date(started).toISOString(),
            user: req.user?.name ?? null,
            role: roleOf(req.user),
            client: clientOf(req),
            operation: op.operationId,
            parameters: logParameters(op.fields, req.body, { ...req.params }),
            result,
            ...(res.locals.confirmed ? { confirmed: true } : {}),
            duration_ms: Date.now() - started,
          })
          .catch((error) => console.error("api v1 command log:", error))
      }
      next()
    }
  }

  /** Before the body is read: an update file is not received for nothing. */
  function reachable(req, res, next) {
    if (!isBusUp()) throw BUS_DOWN
    next()
  }

  /**
   * `plan(req)` gives { summary, effects, state }, or throws when the call is not possible now. The
   * first call answers 428 with them; the same one with X-Confirm is carried out, unless `state`
   * (by default what was shown) has changed since.
   */
  async function confirm(req, res, plan) {
    const confirmed = confirmations.take(req)
    const { summary, effects, state } = await plan(req)
    const verdict =
      typeof confirmed === "function"
        ? confirmed(state ?? { summary, effects })
        : confirmed
    if (verdict === "ok") {
      res.locals.confirmed = true
      return
    }
    if (verdict === "changed") {
      throw new ApiProblem(
        "changed",
        "The instrument has changed since",
        "Nothing was done: try again.",
      )
    }
    throw new ApiProblem(
      "confirmation-required",
      "Confirm this call first",
      summary,
      {
        confirmation: {
          ...confirmations.issue(req, state ?? { summary, effects }),
          summary,
          effects,
        },
      },
    )
  }

  /**
   * A call that acts. `plan`: see confirm(). `would`: see itself(). `before` reads a body that is
   * not JSON. `offBus`: it needs no service, so it is carried out when the bus is down too.
   * `failed`: what was not done, the title of its refusals and of its failures; without one, a
   * failure is said to come from a service.
   */
  function command(method, path, how, plan) {
    const {
      carryOut,
      would,
      before = json,
      offBus = false,
      failed,
    } = typeof how === "function" ? { carryOut: how } : how
    const call = `${method.toUpperCase()} ${path}`
    const op = operationOf(call)
    if (op.confirmed !== Boolean(plan))
      throw new Error(`confirmed in openapi.yaml, or not: ${call}`)
    const steps = [
      known(op, failed),
      logged(op),
      guard(op.role),
      ...(offBus ? [] : [reachable]),
      before,
    ]
    if (op.body) steps.push(bodyOf(op))
    calls.set(call, { carryOut, would, op, failed })
    router[method](routeOf(path), ...steps, async (req, res) => {
      if (plan) await confirm(req, res, plan)
      const { status = 200, body } = await carryOut(req)
      if (body === undefined) return res.status(status).end()
      res.status(status).json(body)
    })
  }

  /**
   * A call that writes its answer itself, `handler(req, res)`, and is not in the log. `failed`: see
   * command().
   */
  function raw(method, path, handler, { failed } = {}) {
    const op = operationOf(`${method.toUpperCase()} ${path}`)
    router[method](
      routeOf(path),
      known(op, failed),
      guard(op.role),
      ...(op.body ? [json, bodyOf(op)] : []),
      handler,
    )
  }

  /**
   * A read. No browser keeps its answer: it can change at any moment, and the next person to use
   * this browser may not be allowed it.
   */
  function read(path, work, { failed } = {}) {
    const answer = async (req) => (await work(req)) ?? {}
    raw(
      "get",
      path,
      async (req, res) => {
        res.set("Cache-Control", "no-store")
        res.json(await answer(req))
      },
      { failed },
    )
    const call = `GET ${path}`
    calls.set(call, {
      carryOut: async (req) => ({ body: await answer(req) }),
      op: operationOf(call),
      failed,
    })
  }

  /** A read of what the bus keeps of a channel; `empty` while nothing has been said on it. */
  function kept(path, channel, empty) {
    read(path, () => {
      const value = cache.get(channel) ?? empty
      if (value !== undefined) return value
      throw new ApiProblem("no-value-yet", "Nothing has been published yet")
    })
  }

  /** A call that only works something out, from its body. */
  function computation(path, compute, options) {
    raw(
      "post",
      path,
      async (req, res) => res.json(await compute(req.body ?? {})),
      options,
    )
  }

  read("/commands", ({ query }) => {
    const limit = query.limit === undefined ? 100 : Number(query.limit)
    const before = query.before === undefined ? undefined : Number(query.before)
    const refused = (why) =>
      new ApiProblem("malformed", "This page of the log cannot be read", why)
    if (!Number.isInteger(limit) || limit < 1 || limit > 500)
      throw refused("`limit` must be a whole number from 1 to 500.")
    if (before !== undefined && !Number.isInteger(before))
      throw refused("`before` must be a whole number.")
    return commandLog.page({ before, limit })
  })

  /**
   * A call that the instrument makes to itself. It rejects with the problem that a page is told.
   * `by`: the work that asks for it, when it is one of the package (../eplankton/works.js).
   * `would`: it rejects as this call would now, and nothing is done.
   */
  async function itself(
    method,
    path,
    body,
    { params = {}, by, would = false } = {},
  ) {
    const call = calls.get(`${method} ${path}`)
    const work = would ? call.would : call.carryOut
    if (!work)
      throw new ApiProblem(
        "malformed",
        "Nothing tells whether this call would be refused",
      )
    try {
      return await work({ body, params, query: {}, headers: {}, by })
    } catch (error) {
      throw whyNot(error, call)
    }
  }

  return {
    command,
    computation,
    read,
    kept,
    raw,
    carryOut: itself,
    inTurn: createOrder(),
  }
}
