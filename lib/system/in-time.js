/** What was asked may still be done: only its answer did not come. */
export class NoAnswer extends Error {
  constructor(who, ms) {
    super(`no answer on ${who} within ${ms / 1000} s`)
    this.name = "NoAnswer"
  }
}

export async function inTime(who, work, ms) {
  const late = Promise.withResolvers()
  const timer = setTimeout(() => late.reject(new NoAnswer(who, ms)), ms)
  try {
    return await Promise.race([work, late.promise])
  } finally {
    clearTimeout(timer)
  }
}
