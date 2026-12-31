import assert from "node:assert/strict"
import { test } from "node:test"

import {
  connectWithLogin,
  fetchPageLogin,
  pageBusUrl,
  parseLogin,
  readNodeLogin,
} from "./bus-login.js"

test("page: the bus is /mqtt on the page's own scheme, host and port", () => {
  assert.equal(
    pageBusUrl({ protocol: "http:", host: "planktoscope.local:8081" }),
    "ws://planktoscope.local:8081/mqtt",
  )
  assert.equal(
    pageBusUrl({ protocol: "http:", host: "192.168.4.1" }),
    "ws://192.168.4.1/mqtt",
  )
  assert.equal(
    pageBusUrl({ protocol: "https:", host: "scope.example" }),
    "wss://scope.example/mqtt",
  )
})

test("login file: the first line, split at the first colon", () => {
  assert.deepEqual(parseLogin("backend:a1b2:c3\n"), {
    username: "backend",
    password: "a1b2:c3",
  })
  assert.equal(parseLogin(""), null)
  assert.equal(parseLogin(":nopassword"), null)
  assert.equal(parseLogin("no colon"), null)
})

test("node: reads its own file, and a missing file is no login", () => {
  const files = { "/bus/backend": "backend:secret\n" }
  const fs = {
    readFileSync(path) {
      if (path in files) return files[path]
      throw Object.assign(new Error("missing"), { code: "ENOENT" })
    },
  }
  assert.deepEqual(readNodeLogin({ fs, path: "/bus/backend" }), {
    username: "backend",
    password: "secret",
  })
  const quiet = console.error
  console.error = () => {}
  try {
    assert.equal(readNodeLogin({ fs, path: "/bus/none" }), null)
  } finally {
    console.error = quiet
  }
  assert.equal(
    readNodeLogin({ fs: undefined }),
    null,
    "a page has no file system",
  )
})

test("page: asks the backend, same origin, and takes only a well-formed answer", async () => {
  const calls = []
  const answer = (status, body) => async (url, init) => {
    calls.push([url, init])
    return { ok: status === 200, status, json: async () => body }
  }
  assert.deepEqual(
    await fetchPageLogin(
      answer(200, { username: "browser-operator", password: "p" }),
    ),
    {
      username: "browser-operator",
      password: "p",
    },
  )
  assert.equal(calls[0][0], "/api/auth/bus")
  assert.equal(calls[0][1].credentials, "same-origin")
  assert.equal(
    await fetchPageLogin(answer(401, { error: "login-required" })),
    null,
  )
  assert.equal(await fetchPageLogin(answer(200, { username: "x" })), null)
  assert.equal(
    await fetchPageLogin(async () => {
      throw new Error("offline")
    }),
    null,
  )
})

test("connect: waits for a login, then connects once with it", async () => {
  const client = {
    options: {},
    connects: 0,
    connect() {
      this.connects++
    },
  }
  const logins = [null, null, { username: "browser-admin", password: "p" }]
  const waits = []
  const name = await connectWithLogin(client, async () => logins.shift(), {
    retryMs: 5,
    wait: async (ms) => waits.push(ms),
  })
  assert.equal(name, "browser-admin")
  assert.deepEqual(waits, [5, 5])
  assert.equal(client.connects, 1)
  assert.deepEqual(client.options, { username: "browser-admin", password: "p" })
})

test("node: an unreadable file (EACCES, any error) is no login and never throws", () => {
  const logged = []
  const quiet = console.error
  console.error = (...args) => logged.push(args.join(" "))
  try {
    for (const error of [
      Object.assign(new Error("denied"), { code: "EACCES" }),
      new Error("no code"),
      "a string",
    ]) {
      const fs = {
        readFileSync() {
          throw error
        },
      }
      assert.equal(readNodeLogin({ fs, path: "/bus/backend" }), null)
    }
  } finally {
    console.error = quiet
  }
  assert.equal(logged.length, 3)
  assert.match(logged[0], /EACCES/)
  assert.ok(logged.every((line) => line.includes("/bus/backend")))
})

test("connect: an error from the login or from connect is logged, retried, never thrown", async () => {
  const quiet = console.error
  const logged = []
  console.error = (...args) => logged.push(args)
  try {
    let tries = 0
    const client = {
      options: {},
      connects: 0,
      connect() {
        this.connects++
        if (this.connects === 1) throw new Error("connect failed")
      },
    }
    const waits = []
    const name = await connectWithLogin(
      client,
      async () => {
        tries++
        if (tries === 1)
          throw Object.assign(new Error("denied"), { code: "EACCES" })
        return { username: "backend", password: "p" }
      },
      { retryMs: 5, wait: async (ms) => waits.push(ms) },
    )
    assert.equal(name, "backend")
    assert.equal(
      tries,
      3,
      "a throwing login, a throwing connect, then a connect",
    )
    assert.equal(client.connects, 2)
    assert.deepEqual(waits, [5, 5])
    assert.equal(logged.length, 2)
  } finally {
    console.error = quiet
  }
})

test("connect: the backend's own path survives an unreadable login file", async () => {
  const quiet = console.error
  console.error = () => {}
  try {
    const fs = {
      readFileSync() {
        throw Object.assign(new Error("denied"), { code: "EACCES" })
      },
    }
    const client = { options: {}, connect() {} }
    // As lib/bus/mqtt.js does in Node: no login is an empty one, and the broker refuses it.
    const name = await connectWithLogin(
      client,
      async () => readNodeLogin({ fs, path: "/bus/backend" }) ?? {},
      {
        wait: async () => {},
      },
    )
    assert.equal(name, undefined)
    assert.deepEqual(client.options, {
      username: undefined,
      password: undefined,
    })
  } finally {
    console.error = quiet
  }
})
