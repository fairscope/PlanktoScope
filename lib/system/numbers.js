/*
 * Numbers as the pages, the API and the report write them: a comma between thousands and a point
 * before the decimals, whatever the language of the browser.
 */

import { isBlank } from "./blank.js"

/** What is shown for a value that is not known: 0 would be a measure. */
export const UNKNOWN = "—"

const isNumber = (value) => !isBlank(value) && Number.isFinite(Number(value))

export const writeNumber = (value, decimals = 6) =>
  isNumber(value)
    ? Number(value).toLocaleString("en-US", { maximumFractionDigits: decimals })
    : UNKNOWN

export const counted = (count, one, several = `${one}s`) =>
  `${writeNumber(count)} ${Number(count) === 1 ? one : several}`

/** "5 µL": a line never breaks between the two */
export const amount = (value, unit) => `${writeNumber(value)}\u00a0${unit}`

/** An estimate has two figures: 1476 is 1500, 0.2074 is 0.21 */
export const twoFigures = (value) => Number(value.toPrecision(2))

/** The decimals that leave it two of them: 2 for 0.207, 1 for 2.07, 0 for 20.7 */
export const decimalsFor = (value) =>
  value > 0 ? Math.min(6, Math.max(0, 1 - Math.floor(Math.log10(value)))) : 0

/** A volume in mL, with three decimals, or those that a tiny one needs: 0.2074 is "0.207" */
export const millilitres = (mL) => writeNumber(mL, Math.max(3, decimalsFor(mL)))

/** In decimal units: "262 MB" */
export function sizeWords(bytes) {
  if (bytes < 1e6) return `${Math.ceil(bytes / 1e3)} kB`
  if (Math.round(bytes / 1e6) < 1000) return `${Math.round(bytes / 1e6)} MB`
  const giga = bytes / 1e9
  return `${giga < 9.95 ? giga.toFixed(1) : Math.round(giga)} GB`
}

export function durationWords(seconds) {
  const [s, min, h] = [1, 60, 3600].map((unit) => Math.round(seconds / unit))
  if (s < 60) return amount(s, "s")
  const [large, small] =
    s < 3600
      ? [amount(Math.floor(s / 60), "min"), s % 60 && amount(s % 60, "s")]
      : min < 24 * 60
        ? [
            amount(Math.floor(min / 60), "h"),
            min % 60 && `${String(min % 60).padStart(2, "0")}\u00a0min`,
          ]
        : [counted(Math.floor(h / 24), "day"), h % 24 && amount(h % 24, "h")]
  return small ? `${large} ${small}` : large
}
