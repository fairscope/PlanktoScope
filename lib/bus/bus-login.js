/*
 * How lib/bus/mqtt.js logs in to the bus, which refuses whoever has no login and only listens on
 * 127.0.0.1.
 *
 *   a page       by its own address, at /mqtt (Caddy), with the login of its role, that the
 *                backend gives once the person has logged in: until then, it asks again
 *   the backend  ws://127.0.0.1:9001, with the login that os/mosquitto/bus-logins.sh writes at
 *                each start, "<name>:<password>"
 */

export const LOGIN_FOLDER = "/home/pi/PlanktoScope/bus"
export const NODE_URL = "ws://127.0.0.1:9001/"
export const RETRY_MS = 3000
export const LOGIN_TIMEOUT_MS = 5000

export function pageBusUrl(location) {
  const scheme = location.protocol === "https:" ? "wss:" : "ws:"
  return `${scheme}//${location.host}/mqtt`
}

export function parseLogin(text) {
  const line = String(text ?? "")
    .split("\n")[0]
    .trim()
  const index = line.indexOf(":")
  if (index <= 0) return null
  return { username: line.slice(0, index), password: line.slice(index + 1) }
}

export function readNodeLogin({
  fs = globalThis.process?.getBuiltinModule?.("node:fs"),
  path = globalThis.process?.env?.PLANKTOSCOPE_BUS_LOGIN ||
    `${LOGIN_FOLDER}/backend`,
  say = console.error,
} = {}) {
  if (!fs) return null
  try {
    return parseLogin(fs.readFileSync(path, "utf8"))
  } catch (error) {
    // The backend goes on without the bus.
    const reason =
      error?.code === "ENOENT"
        ? "no message bus login"
        : `cannot read the message bus login (${error?.code ?? error})`
    say(`${reason} in ${path}: the broker will refuse this client`)
    return null
  }
}

export async function fetchPageLogin(
  request = globalThis.fetch,
  timeoutMs = LOGIN_TIMEOUT_MS,
) {
  try {
    const response = await request("/api/auth/bus", {
      credentials: "same-origin",
      cache: "no-store",
      // Without a limit, one request left unanswered would keep the page off the bus.
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!response.ok) return null
    const login = await response.json()
    if (
      typeof login?.username !== "string" ||
      typeof login?.password !== "string"
    )
      return null
    return { username: login.username, password: login.password }
  } catch {
    return null
  }
}

/*
 * For a client made with `manualConnect: true`. Asks again until it has a login and the client has
 * started to connect. Never throws: nobody would catch it.
 */
export async function connectWithLogin(
  client,
  getLogin,
  { retryMs = RETRY_MS, wait } = {},
) {
  const pause =
    wait ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
  for (;;) {
    try {
      const login = await getLogin()
      if (login) {
        client.options.username = login.username
        client.options.password = login.password
        client.connect()
        return login.username
      }
    } catch (error) {
      console.error(
        `message bus: could not log in, trying again in ${retryMs} ms:`,
        error,
      )
    }
    await pause(retryMs)
  }
}
