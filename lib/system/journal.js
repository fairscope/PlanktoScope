/**
 * An error in a word, for the journal: never its message, which can quote what was read or typed,
 * such as a key, a password or the answer of a server.
 */
export const inShort = (error) =>
  error?.shortMessage ?? error?.code ?? error?.name ?? String(error)
