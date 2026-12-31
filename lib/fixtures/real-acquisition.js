/*
 * A real acquisition of 10 images, of 7 July 2026: one object in seven of its 833, in their order
 * and with all their digits. real-acquisition.txt has its table column by column, so that it can be
 * read: the name, the kind and the value of a column that says the same everywhere, or below it one
 * value for each object.
 */
import { readFileSync } from "node:fs"

const columns = []
for (const line of readFileSync(
  new URL("real-acquisition.txt", import.meta.url),
  "utf8",
)
  .split("\n")
  .slice(0, -1)) {
  if (line.startsWith(" "))
    columns.at(-1).values.push(...line.trim().split(" "))
  else {
    const [name, kind, same] = line.split("\t")
    columns.push({ name, kind, same, values: [] })
  }
}
const objects = Math.max(...columns.map(({ values }) => values.length))
const lines = [columns.map(({ name }) => name), columns.map(({ kind }) => kind)]
for (let n = 0; n < objects; n++)
  lines.push(columns.map(({ same, values }) => same ?? values[n]))

/** The text of its .tsv, as the segmenter writes it */
export const REAL_TABLE = lines.map((line) => line.join("\t") + "\n").join("")
