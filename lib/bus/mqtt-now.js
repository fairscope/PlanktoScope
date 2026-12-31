/*
 * A command leaves now, or not at all. mqtt.js keeps what it is given while the
 * link is down, and a QoS 1 publish until it is confirmed, and sends it when the
 * link is back: a pump would turn because of an order given before a cut.
 *
 * So a command goes out at QoS 0, which is kept by neither mqtt.js nor the
 * broker, and only on the link it was asked on.
 */

export class NotSentError extends Error {
  constructor() {
    super("Not sent: the link to the bus is down")
    this.name = "NotSentError"
  }
}

/* What mqtt.js says of what had not left when the link was cut */
const GIVEN_UP = /^(Connection closed|client disconnecting)$/

export function followLink(client) {
  let cuts = 0
  client.on("close", () => (cuts += 1))
  return {
    /** The link of now, to give to check(). Throws without one. */
    mark() {
      if (client.connected !== true) throw new NotSentError()
      return cuts
    },
    /** Throws when the link was cut since mark(), even if it is back. */
    check(mark) {
      if (client.connected !== true || cuts !== mark) throw new NotSentError()
    },
    async sent(work) {
      try {
        return await work
      } catch (error) {
        throw GIVEN_UP.test(error?.message) ? new NotSentError() : error
      }
    },
  }
}
