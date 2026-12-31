/** One after the other, each with its full stop. Those that are empty are left out. */
export const sentences = (...parts) =>
  parts
    .filter(Boolean)
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`))
    .join(" ")

const AND = new Intl.ListFormat("en-GB")
export const listOf = (words) => AND.format(words)

export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1)
