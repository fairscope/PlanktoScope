import assert from "node:assert/strict"
import { test } from "node:test"

import { fromAnotherSite, refuseOtherSites } from "./other-site.js"

test("a page of another site is recognised", () => {
  const call = (origin, host = "planktoscope.local") => ({
    headers: { host, ...(origin && { origin }) },
  })
  assert.equal(fromAnotherSite(call(undefined)), false, "a script")
  assert.equal(fromAnotherSite(call("http://planktoscope.local")), false)
  assert.equal(
    fromAnotherSite(call("http://planktoscope.local", "PlanktoScope.local")),
    false,
  )
  assert.equal(
    fromAnotherSite(call("http://192.168.4.1:8081", "192.168.4.1:8081")),
    false,
  )
  assert.equal(
    fromAnotherSite(call("http://localhost:5173")),
    false,
    "the development server",
  )
  assert.equal(fromAnotherSite(call("http://example.org")), true)
  assert.equal(
    fromAnotherSite(call("http://planktoscope.local:3000")),
    true,
    "another port",
  )
  assert.equal(
    fromAnotherSite(call("http://planktoscope.local.example.org")),
    true,
  )
  assert.equal(fromAnotherSite(call("null")), true)
})

test("it can ask, and change nothing", () => {
  let passed = 0
  const ask = (method) =>
    refuseOtherSites(
      {
        method,
        headers: { host: "planktoscope.local", origin: "http://example.org" },
      },
      {},
      () => (passed += 1),
    )
  for (const method of ["GET", "HEAD", "OPTIONS"]) ask(method)
  assert.equal(passed, 3)
  for (const method of ["POST", "PUT", "PATCH", "DELETE"])
    assert.throws(() => ask(method), { type: "other-site" }, method)
  assert.equal(passed, 3)
})
