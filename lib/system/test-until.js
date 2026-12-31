import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"

/* Far longer than anything that a test waits for, also on a machine that does much else */
const LONG_MS = 10_000

/** Resolves to what `isSo()` gives, or resolves to, once that is true; the test fails if it never is. */
export async function until(isSo) {
  const last = performance.now() + LONG_MS
  for (;;) {
    const so = await isSo()
    if (so) return so
    if (performance.now() > last) assert.fail(`never so: ${isSo}`)
    await sleep(1)
  }
}
