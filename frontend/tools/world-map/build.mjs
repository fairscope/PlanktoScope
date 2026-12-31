#!/usr/bin/env node
/*
 * The offline world of the Metadata maps, from Natural Earth.
 *
 *   node tools/world-map/build.mjs <folder of Natural Earth GeoJSON>
 *
 * Reads the GeoJSON files of Natural Earth v5.1.2 (public domain,
 * https://github.com/nvkelso/natural-earth-vector, folder geojson/):
 *   ne_110m_land, ne_110m_admin_0_boundary_lines_land,
 *   ne_50m_land, ne_50m_admin_0_boundary_lines_land, ne_50m_admin_0_countries,
 *   ne_10m_land, ne_10m_coastline
 * and writes public/map/ (served by the instrument, so the map needs no internet):
 *   world-110m.json        opened with the page: land, borders, country names
 *   world-50m.json         zoom 3 and closer
 *   coast-10m/index.json   zoom 6 and closer: the 10-degree squares that hold land
 *   coast-10m/<la>_<lo>.json  one square: south-west corner, in tens of degrees
 *
 * Each shape is a list of integers: the first point, then the difference to the previous point, all
 * in units of `step` degrees (longitude, latitude), as map-data.js decodes it. Points that fall on
 * the same grid cell as the one before are dropped. The output is the same for the same input.
 *
 * Squares at 10m: a land ring is cut to the square (Sutherland-Hodgman, exact for a rectangle), so
 * the fill of neighbouring squares meets without overlap; the cut edges are not coast, so a square
 * draws its fill without an outline and the coast from ne_10m_coastline, whose lines are split into
 * runs whose segments have their middle in the square (a segment is never cut: no gap).
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(HERE, "../../public/map")
const SRC = process.argv[2]
if (!SRC) {
  console.error(
    "usage: node tools/world-map/build.mjs <folder of Natural Earth GeoJSON>",
  )
  process.exit(2)
}

const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(SRC, `${name}.geojson`), "utf8"))
    .features

function polygonsOf(geometry) {
  if (geometry.type === "Polygon") return [geometry.coordinates]
  if (geometry.type === "MultiPolygon") return geometry.coordinates
  return []
}
function linesOf(geometry) {
  if (geometry.type === "LineString") return [geometry.coordinates]
  if (geometry.type === "MultiLineString") return geometry.coordinates
  return []
}

/* points -> [x0, y0, dx1, dy1, ...] on the grid, or null when under 2 points (a ring needs 3) */
function encode(points, step, min) {
  const flat = []
  let px = null
  let py = null
  for (const [lon, lat] of points) {
    const x = Math.round(lon / step)
    const y = Math.round(lat / step)
    if (x === px && y === py) continue
    if (px === null) flat.push(x, y)
    else flat.push(x - px, y - py)
    px = x
    py = y
  }
  return flat.length / 2 >= min ? flat : null
}

function encodePolygons(polygons, step) {
  const out = []
  for (const rings of polygons) {
    const encoded = rings.map((r) => encode(r, step, 3)).filter(Boolean)
    if (encoded.length) out.push(encoded)
  }
  return out
}

function encodeLines(lines, step) {
  return lines.map((l) => encode(l, step, 2)).filter(Boolean)
}

/* Sutherland-Hodgman against one square [x0, x0+s] x [y0, y0+s] */
function clipRing(ring, x0, y0, s) {
  const edges = [
    (p) => p[0] >= x0,
    (p) => p[0] <= x0 + s,
    (p) => p[1] >= y0,
    (p) => p[1] <= y0 + s,
  ]
  const cut = [
    (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])],
    (a, b) => [
      x0 + s,
      a[1] + ((b[1] - a[1]) * (x0 + s - a[0])) / (b[0] - a[0]),
    ],
    (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0],
    (a, b) => [
      a[0] + ((b[0] - a[0]) * (y0 + s - a[1])) / (b[1] - a[1]),
      y0 + s,
    ],
  ]
  let pts = ring
  for (let e = 0; e < 4 && pts.length; e++) {
    const inside = edges[e]
    const next = []
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      const ia = inside(a)
      const ib = inside(b)
      if (ia) next.push(a)
      if (ia !== ib) next.push(cut[e](a, b))
    }
    pts = next
  }
  return pts
}

function bbox(points) {
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [x, y] of points) {
    if (x < w) w = x
    if (x > e) e = x
    if (y < s) s = y
    if (y > n) n = y
  }
  return [w, s, e, n]
}

const SQUARE = 10
const keyOf = (la, lo) => `${la}_${lo}`

function squares10m(step) {
  const cells = new Map()
  const cell = (k) => {
    if (!cells.has(k)) cells.set(k, { land: [], coast: [] })
    return cells.get(k)
  }
  for (const f of read("ne_10m_land")) {
    for (const rings of polygonsOf(f.geometry)) {
      const [w, s, e, n] = bbox(rings[0])
      for (let la = Math.floor(s / SQUARE); la * SQUARE < n; la++) {
        for (let lo = Math.floor(w / SQUARE); lo * SQUARE < e; lo++) {
          const clipped = rings
            .map((r) =>
              clipRing(r.slice(0, -1), lo * SQUARE, la * SQUARE, SQUARE),
            )
            .filter((r) => r.length >= 3)
          if (!clipped.length) continue
          const enc = encodePolygons([clipped], step)
          if (enc.length) cell(keyOf(la, lo)).land.push(...enc)
        }
      }
    }
  }
  for (const f of read("ne_10m_coastline")) {
    for (const line of linesOf(f.geometry)) {
      let run = null
      let runKey = null
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1]
        const b = line[i]
        const k = keyOf(
          Math.floor((a[1] + b[1]) / 2 / SQUARE),
          Math.floor((a[0] + b[0]) / 2 / SQUARE),
        )
        if (k !== runKey) {
          if (run) cell(runKey).coast.push(run)
          run = [a]
          runKey = k
        }
        run.push(b)
      }
      if (run) cell(runKey).coast.push(run)
    }
  }
  const out = {}
  for (const [k, c] of [...cells].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const coast = encodeLines(c.coast, step)
    if (c.land.length || coast.length) out[k] = { land: c.land, coast }
  }
  return out
}

function labels() {
  return read("ne_50m_admin_0_countries")
    .map((f) => f.properties)
    .filter(
      (p) => p.NAME && Number.isFinite(p.LABEL_X) && Number.isFinite(p.LABEL_Y),
    )
    .map((p) => [
      p.NAME,
      Math.round(p.LABEL_Y * 100) / 100,
      Math.round(p.LABEL_X * 100) / 100,
      Number.isFinite(p.MIN_LABEL) ? p.MIN_LABEL : 5,
    ])
    .sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? -1 : 1))
}

const SOURCE = "Natural Earth v5.1.2 (public domain)"

/* A file on one line of 500,000 characters cannot be compared with the one before it. */
const LONGEST_LINE = 400
function inLines(json) {
  let text = ""
  let length = 0
  for (const [part] of json.matchAll(/(?:"[^"]*"|[^",])+,?/g)) {
    if (length + part.length > LONGEST_LINE) {
      text += "\n"
      length = 0
    }
    text += part
    length += part.length
  }
  return text + "\n"
}
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, inLines(JSON.stringify(data)))
}

fs.rmSync(OUT, { recursive: true, force: true })
const level = (scale, step, withLabels) => ({
  source: SOURCE,
  step,
  land: encodePolygons(
    read(`ne_${scale}_land`).flatMap((f) => polygonsOf(f.geometry)),
    step,
  ),
  borders: encodeLines(
    read(`ne_${scale}_admin_0_boundary_lines_land`).flatMap((f) =>
      linesOf(f.geometry),
    ),
    step,
  ),
  ...(withLabels ? { labels: labels() } : {}),
})
write(path.join(OUT, "world-110m.json"), level("110m", 0.01, true))
write(path.join(OUT, "world-50m.json"), level("50m", 0.005, false))

const STEP_10M = 0.002
const sq = squares10m(STEP_10M)
for (const [k, c] of Object.entries(sq)) {
  write(path.join(OUT, "coast-10m", `${k}.json`), { step: STEP_10M, ...c })
}
write(path.join(OUT, "coast-10m", "index.json"), {
  source: SOURCE,
  square: SQUARE,
  squares: Object.keys(sq),
})
console.log(`wrote ${OUT}: 2 levels, ${Object.keys(sq).length} squares at 10m`)
