/** Nothing was filled in: no value, or only spaces. 0 is a value. */
export const isBlank = (value) => String(value ?? "").trim() === ""
