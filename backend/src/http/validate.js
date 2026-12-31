/*
 * Request bodies are checked against the contract's own schemas
 * (api/v1/schemas/*.json), so the gateway refuses exactly what the contract
 * says it refuses. Answers are open shapes and are not checked here.
 */

import { Ajv2020 } from "ajv/dist/2020.js"

import { SCHEMA_FILES, schemaFile } from "./contract.js"

const ajv = new Ajv2020({ strict: false, allErrors: true })
ajv.addFormat("date-time", (text) => !Number.isNaN(Date.parse(text)))
ajv.addFormat("password", true)
for (const file of SCHEMA_FILES) {
  ajv.addSchema(await schemaFile(file), `schemas/${file}`)
}

const MOST_SAID = 5

const TYPES = {
  number: "a number",
  integer: "a whole number",
  string: "text",
  boolean: "true or false",
  array: "a list",
  object: "a group of fields",
  null: "null",
}

const oneOf = (words) =>
  words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`

/* "/order/0" -> "order.0"; a name that the caller made up is cut. */
const nameOf = (path, field) =>
  `"${[...path.split("/").slice(1), ...(field === undefined ? [] : [field])].join(".").slice(0, 80)}"`

/**
 * One error of the schema as a sentence. It never repeats the value, nor the name of a
 * field that no form of this call has: it can be a value put in the wrong place.
 */
function sentence({ keyword, instancePath, params, message }, known) {
  const it = instancePath ? nameOf(instancePath) : "The request body"
  const must = (what) => `${it} must be ${what}.`
  switch (keyword) {
    case "required":
      return `${nameOf(instancePath, params.missingProperty)} is missing.`
    case "additionalProperties":
      return instancePath === "" && known.has(params.additionalProperty)
        ? `${nameOf("", params.additionalProperty)} does not go with the other fields of this call.`
        : `${it} holds a field that this call does not have.`
    case "type":
      return must(
        oneOf([params.type].flat().map((type) => TYPES[type] ?? type)),
      )
    case "enum":
      return must(
        oneOf(params.allowedValues.map((value) => JSON.stringify(value))),
      )
    case "const":
      return must(JSON.stringify(params.allowedValue))
    case "minimum":
      return must(`${params.limit} or more`)
    case "maximum":
      return must(`${params.limit} or less`)
    case "exclusiveMinimum":
      return must(`above ${params.limit}`)
    case "exclusiveMaximum":
      return must(`below ${params.limit}`)
    case "minProperties":
    case "minItems":
    case "minLength":
      return params.limit === 1
        ? `${it} cannot be empty.`
        : `${it} is too short: ${params.limit} at least.`
    case "maxItems":
    case "maxLength":
      return `${it} is too long: ${params.limit} at most.`
    case "uniqueItems":
      return `${it} holds the same value twice.`
    case "format":
      return params.format === "date-time"
        ? must("a date and time, such as 2026-12-23T18:30:00Z")
        : `${it} is not valid.`
    case "pattern":
      if (params.pattern.includes("\\d{4}"))
        return must("a date, such as 2026-12-23")
      if (params.pattern.includes("/"))
        return `${it} cannot be "." or "..", nor hold a slash or a line break.`
      return `${it} is not in the form that is expected.`
    default:
      return `${it} is not valid: it ${message}.`
  }
}

/* The field of the body that an error is about, or undefined: it is about the body, or no form has it. */
function fieldOf({ instancePath, params }, known) {
  const name =
    instancePath.split("/")[1] ??
    params.missingProperty ??
    params.additionalProperty
  return known.has(name) ? name : undefined
}

/** The reasons for a body that has none of its possible forms (a oneOf of the contract). */
function reasonsOfForms(errors, schemas, reasonOf) {
  const forms = schemas.map((_, i) =>
    errors.filter(({ schemaPath }) => schemaPath.startsWith(`#/oneOf/${i}/`)),
  )
  const without = (list, test) => list.filter((form) => !form.some(test))
  // A field that every form has, each with its own value (`action`), tells which one is meant.
  const isOther = ({ keyword, instancePath }) =>
    keyword === "const" &&
    schemas.every(({ properties }) => properties?.[instancePath.slice(1)])
  const meant = without(forms, isOther)
  if (meant.length === 0) {
    const others = errors.filter(isOther)
    const values = [
      ...new Set(
        others.map(({ params }) => JSON.stringify(params.allowedValue)),
      ),
    ]
    return [
      {
        ...reasonOf(others[0]),
        text: `${nameOf(others[0].instancePath)} must be ${oneOf(values)}.`,
      },
    ]
  }
  // Else the one that has the fields that were given.
  const close = without(meant, ({ keyword }) =>
    ["required", "additionalProperties"].includes(keyword),
  )
  for (const found of [meant, close])
    if (found.length === 1) return found[0].map(reasonOf)
  const [first, ...rest] = forms.map((form) => form.map(reasonOf))
  const everywhere = first.filter(({ text }) =>
    rest.every((form) => form.some((reason) => reason.text === text)),
  )
  if (everywhere.length > 0) return everywhere
  const all = [
    ...new Set(schemas.flatMap(({ required = [] }) => required)),
  ].map((name) => nameOf("", name))
  return [{ text: `Give ${oneOf(all)}, and only one of them.` }]
}

/**
 * A function that answers null for a valid value, else { says, refused }: the reasons, as sentences,
 * and the names of the fields that they are about, undefined when there is none.
 */
export function validator(ref) {
  // A schema written inline in openapi.yaml comes as an object.
  const validate =
    typeof ref === "string" ? ajv.getSchema(ref) : ajv.compile(ref)
  if (!validate) throw new Error(`no schema ${ref}`)
  return (value) => {
    if (validate(value)) return null
    const { errors, schema } = validate
    const known = new Set(
      [schema, ...(schema.oneOf ?? [])].flatMap(({ properties = {} }) =>
        Object.keys(properties),
      ),
    )
    const reasonOf = (error) => ({
      text: sentence(error, known),
      field: fieldOf(error, known),
    })
    const outside = errors.filter(
      ({ schemaPath }) => !schemaPath.startsWith("#/oneOf"),
    )
    const reasons =
      outside.length > 0
        ? outside.map(reasonOf)
        : reasonsOfForms(errors, schema.oneOf, reasonOf)
    const all = [...new Set(reasons.map(({ text }) => text))]
    const more = all.length - MOST_SAID
    const refused = [...new Set(reasons.map(({ field }) => field))].filter(
      Boolean,
    )
    return {
      says: [
        ...all.slice(0, MOST_SAID),
        more > 0 &&
          `There ${more === 1 ? "is one more error" : `are ${more} more errors`}.`,
      ]
        .filter(Boolean)
        .join(" "),
      refused: refused.length > 0 ? refused : undefined,
    }
  }
}

export { ajv }
