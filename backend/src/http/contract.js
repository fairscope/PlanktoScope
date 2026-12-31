/*
 * The contract of API v1, read from api/v1/ at the root of the repository.
 * The YAML documents are served as JSON; the schemas are served as they are.
 */

import { readFile } from "node:fs/promises"

import { parse } from "yaml"

export const CONTRACT_DIR = new URL("../../../api/v1/", import.meta.url)

export const SCHEMA_FILES = Object.freeze([
  "common.json",
  "config.json",
  "data.json",
  "devices.json",
  "eplankton.json",
  "events.json",
  "network.json",
  "segmentation.json",
  "system.json",
])

const cache = new Map()

async function load(name, read) {
  if (!cache.has(name)) {
    cache.set(
      name,
      readFile(new URL(name, CONTRACT_DIR), "utf8").then(read, (error) => {
        cache.delete(name)
        throw error
      }),
    )
  }
  return cache.get(name)
}

export function contractFile(name) {
  return load(name, parse)
}

export function schemaFile(name) {
  if (!SCHEMA_FILES.includes(name))
    throw new Error(`not a schema file: ${name}`)
  return load(`schemas/${name}`, JSON.parse)
}

export const API_VERSION = (await contractFile("openapi.yaml")).info.version
