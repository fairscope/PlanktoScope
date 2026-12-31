/*
 * The log of what was asked of the instrument, and the question that comes before what cannot be
 * undone. The rules are those of openapi.yaml (info.description): every call that is not a read is
 * written, accepted or refused; one marked x-planktoscope-destructive answers 428 with what it
 * would do, and is carried out when it comes again with X-Confirm. A password is never repeated,
 * nor, in the log, what names a person (x-planktoscope-private).
 */

import { randomBytes, createHash } from "node:crypto"
import { appendFile, readFile, writeFile, mkdir } from "node:fs/promises"
import { dirname } from "node:path"

import { ajv } from "./validate.js"

export const COMMAND_LOG_PATH = "/home/pi/PlanktoScope/api-v1-commands.jsonl"
/* The log keeps this many entries; older ones go when it is twice as long. */
export const COMMAND_LOG_KEEP = 5000
export const CONFIRM_TTL_MS = 2 * 60 * 1000

/**
 * One JSON line per entry. `path` null keeps the log in memory only (tests).
 * Ids keep increasing across restarts: the last id is read back at start.
 */
export function createCommandLog({
  path = COMMAND_LOG_PATH,
  keep = COMMAND_LOG_KEEP,
} = {}) {
  let entries = null
  let loading = null
  let lastId = 0
  let writing = Promise.resolve()
  let cut = false

  // Once, also for two calls at the same time: they would give the same ids.
  const load = () => (loading ??= readAll())

  async function readAll() {
    entries = []
    if (path) {
      try {
        const text = await readFile(path, "utf8")
        /* A line cut by a power loss must not swallow the next entry. */
        cut = text.length > 0 && !text.endsWith("\n")
        for (const line of text.split("\n")) {
          if (!line.trim()) continue
          try {
            entries.push(JSON.parse(line))
          } catch {
            /* A line cut by a power loss is skipped. */
          }
        }
      } catch (error) {
        if (error.code !== "ENOENT") console.error("api v1 command log:", error)
      }
    }
    lastId = entries.reduce((max, entry) => Math.max(max, entry.id ?? 0), 0)
    return entries
  }

  async function add(entry) {
    await load()
    const full = { id: ++lastId, ...entry }
    entries.push(full)
    if (path) {
      writing = writing.then(async () => {
        try {
          await mkdir(dirname(path), { recursive: true })
          if (entries.length > 2 * keep) {
            entries = entries.slice(-keep)
            await writeFile(
              path,
              entries.map((e) => JSON.stringify(e)).join("\n") + "\n",
            )
          } else {
            await appendFile(
              path,
              (cut ? "\n" : "") + JSON.stringify(full) + "\n",
            )
            cut = false
          }
        } catch (error) {
          console.error("api v1 command log:", error)
        }
      })
      await writing
    } else if (entries.length > 2 * keep) {
      entries = entries.slice(-keep)
    }
    return full
  }

  /** Newest first, `limit` entries with an id below `before`. */
  async function page({ before, limit = 100 } = {}) {
    await load()
    const all = entries
    const older = before === undefined ? all : all.filter((e) => e.id < before)
    const chosen = older.slice(-limit).reverse()
    const oldest = chosen.at(-1)
    const more = oldest !== undefined && all.some((e) => e.id < oldest.id)
    return { entries: chosen, next_before: more ? oldest.id : null }
  }

  return { add, page }
}

function resolve(schema, base) {
  if (!schema?.$ref) return { schema, base }
  const [file, pointer] = schema.$ref.split("#")
  const id = file
    ? file.startsWith("schemas/")
      ? file
      : `schemas/${file}`
    : base
  const target = ajv.getSchema(`${id}#${pointer}`)?.schema
  return resolve(target, id)
}

/** The fields a body schema knows, each with whether the log hides it. */
export function knownFields(ref) {
  if (typeof ref !== "string") return knownFieldsOf(ref, undefined)
  return knownFieldsOf({ $ref: ref }, ref.split("#")[0])
}

function knownFieldsOf(root, file) {
  const fields = new Map()
  const visit = (raw, base) => {
    const { schema, base: at } = resolve(raw, base)
    if (!schema || typeof schema !== "object") return
    for (const [key, sub] of Object.entries(schema.properties ?? {})) {
      const { schema: field } = resolve(sub, at)
      const secret =
        field?.format === "password" ||
        field?.["x-planktoscope-private"] === true ||
        fields.get(key) === true
      fields.set(key, secret)
    }
    for (const list of ["oneOf", "anyOf", "allOf"]) {
      for (const sub of schema[list] ?? []) visit(sub, at)
    }
  }
  visit(root, file)
  return fields
}

/* What one entry holds has a limit: it is kept on the card and in memory. */
const LONGEST = 200

export const cutText = (text, length = LONGEST) => {
  const all = String(text)
  return all.length > length ? `${all.slice(0, length)}…` : all
}

function cutValue(value) {
  if (typeof value === "string") return cutText(value)
  const text = JSON.stringify(value)
  return text?.length > LONGEST ? cutText(text) : value
}

/**
 * The parameters entry of the log: known fields, secrets hidden, unknown ones
 * counted: the name of one can be a value put in the wrong place.
 */
export function logParameters(fields, body, extra = {}) {
  const parameters = Object.fromEntries(
    Object.entries(extra).map(([key, value]) => [key, cutValue(value)]),
  )
  if (body === null || typeof body !== "object" || Array.isArray(body))
    return parameters
  let unknown = 0
  for (const [key, value] of Object.entries(body)) {
    if (!fields?.has(key)) unknown += 1
    else parameters[key] = fields.get(key) ? "<secret>" : cutValue(value)
  }
  if (unknown > 0) parameters.unknown_fields = unknown
  return parameters
}

export function outcomeOf(status) {
  if (status === 428) return "confirmation-required"
  if (status === 202) return "accepted"
  if (status < 400) return "done"
  if (status < 500) return "refused"
  return "failed"
}

export function clientOf(req) {
  const named =
    req.get("x-planktoscope-client") || req.get("user-agent") || "unknown"
  return String(named).slice(0, 80)
}

function digest(value) {
  return createHash("sha256")
    .update(JSON.stringify(value ?? null))
    .digest("hex")
}

/**
 * A token is valid once, for one user, one call (method and path) and one body,
 * until it expires. `effects` are kept so the confirmed call can tell whether
 * what it would do has changed since (then 409).
 */
export function createConfirmations({
  now = () => Date.now(),
  ttlMs = CONFIRM_TTL_MS,
} = {}) {
  const tokens = new Map()

  function sweep() {
    const t = now()
    for (const [token, entry] of tokens)
      if (entry.expires <= t) tokens.delete(token)
  }

  function issue(req, effects) {
    sweep()
    const token = randomBytes(18).toString("base64url")
    const expires = now() + ttlMs
    tokens.set(token, {
      user: req.user?.name ?? null,
      call: `${req.method} ${req.baseUrl}${req.path}`,
      body: digest(req.body),
      effects: digest(effects),
      expires,
    })
    return { token, expires_at: new Date(expires).toISOString() }
  }

  /**
   * "missing", "invalid", or a function: given the effects as they are now, "changed" or
   * "ok". A token is spent by any use. It is looked at when the call arrives: working out
   * the effects may take longer than what is left of its life.
   */
  function take(req) {
    const token = req.get("x-confirm")
    if (!token) return "missing"
    sweep()
    const entry = tokens.get(token)
    tokens.delete(token)
    if (
      !entry ||
      entry.user !== (req.user?.name ?? null) ||
      entry.call !== `${req.method} ${req.baseUrl}${req.path}` ||
      entry.body !== digest(req.body)
    ) {
      return "invalid"
    }
    return (effects) => (entry.effects === digest(effects) ? "ok" : "changed")
  }

  return { issue, take }
}
