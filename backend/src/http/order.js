/*
 * The order of the commands of one page.
 *
 * A command can reach the instrument after another one that its page sent later: the page gave
 * it up, and the Wi-Fi delivered it when it came back. A move would then start after its Stop.
 * So the interface numbers its commands, X-PlanktoScope-Order: <page>-<number>, and one that
 * comes after a later one of the same page, for the same part, is not carried out.
 *
 * What stops a part or turns it off is always carried out. A call without the header too.
 */
import { ApiProblem } from "./problems.js"

const PAGES = 50
const ORDER = /^([\w.]{1,64})-(\d{1,15})$/

/** `inTurn(part, req, always)`: hears the number of a call, and refuses the call if it is late. */
export function createOrder({ pages = PAGES } = {}) {
  /* part → page → the last number heard; the page heard last is at the end */
  const heard = new Map()
  return function inTurn(part, req, always = false) {
    const [, page, text] =
      ORDER.exec(req.headers["x-planktoscope-order"] ?? "") ?? []
    if (!page) return
    if (!heard.has(part)) heard.set(part, new Map())
    const last = heard.get(part)
    const number = Number(text)
    const before = last.get(page) ?? 0
    last.delete(page)
    last.set(page, Math.max(before, number))
    if (last.size > pages) last.delete(last.keys().next().value)
    if (number < before && !always) {
      throw new ApiProblem(
        "late",
        "This command came too late",
        "Nothing was done: a later one of the same page came first.",
      )
    }
  }
}

/** The caller closed the connection: its page gave the call up, or is gone. */
export const hasLeft = (req) =>
  Boolean(req.socket?.destroyed || req.socket?.readableEnded)
