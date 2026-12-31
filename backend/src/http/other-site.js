/*
 * A page of another site, or of another port, sends the cookie of the instrument with what it asks.
 * It cannot read the answer; it must not change anything either.
 */
import { Refusal } from "../../../lib/system/refusal.js"

/*
 * As the browser says it. A script sends no Origin header. localhost is let through: it is the
 * development server, on the person's own computer.
 */
export function fromAnotherSite({ headers: { origin, host = "" } }) {
  if (origin === undefined) return false
  if (!URL.canParse(origin)) return true
  const site = new URL(origin)
  return (
    !["localhost", "127.0.0.1"].includes(site.hostname) &&
    site.host !== host.toLowerCase()
  )
}

export function refuseOtherSites(req, _res, next) {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    fromAnotherSite(req)
  ) {
    throw new Refusal("other-site", "Use the instrument's own page.")
  }
  next()
}
