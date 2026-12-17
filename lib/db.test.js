import { test } from "node:test"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
  exportArchiveFileName,
  findExportArchive,
  getGalleryPath,
} from "./db.js"

test("getGalleryPath", (t) => {
  t.assert.equal(
    getGalleryPath("/home/pi/data/objects/foo"),
    "/ps/data/browse/files/objects/foo",
  )
  t.assert.equal(
    getGalleryPath("/home/pi/data/img/foo"),
    "/ps/data/browse/files/img/foo",
  )
  t.assert.equal(getGalleryPath("/tmp/baz"), null)
})

test("exportArchiveFileName agrees with the segmenter's table (#102)", async (t) => {
  // segmenter/tests/test_archive_name.py checks export_archive_file_name
  // against the same table.
  const { cases } = JSON.parse(
    await readFile(
      new URL("../segmenter/tests/export_archive_names.json", import.meta.url),
      "utf8",
    ),
  )
  t.assert.ok(cases.length > 0)
  for (const [sample_id, acquisition_id, expected] of cases) {
    t.assert.equal(exportArchiveFileName(sample_id, acquisition_id), expected)
  }

  // Two archives with one name: the second export would replace the first.
  const ids_by_name = new Map()
  for (const [sample_id, acquisition_id] of cases) {
    const ids = `${sample_id.replaceAll(" ", "_")}\0${acquisition_id.replaceAll(" ", "_")}`
    const name = exportArchiveFileName(sample_id, acquisition_id)
    if (!ids_by_name.has(name)) ids_by_name.set(name, ids)
    t.assert.equal(ids_by_name.get(name), ids, name)
  }
})

test("findExportArchive", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "export-ecotaxa-"))
  t.after(() => rm(dir, { recursive: true, force: true }))

  t.assert.equal(await findExportArchive(dir, "it's", "it's_2"), null)

  // Only an archive exported before #102, under its raw name.
  await writeFile(join(dir, "ecotaxa_it's_2.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "it's", "it's_2"),
    "ecotaxa_it's_2.zip",
  )

  // Exported again since: the safe name wins.
  await writeFile(join(dir, "ecotaxa_it_s_2_58cb9b08.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "it's", "it's_2"),
    "ecotaxa_it_s_2_58cb9b08.zip",
  )

  // Two samples whose safe names are the same: each finds its own archive,
  // old or new.
  await writeFile(join(dir, "ecotaxa_été_A_001.zip"), "")
  await writeFile(join(dir, "ecotaxa__t__A_001_5c133ef0.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "été", "A_001"),
    "ecotaxa_été_A_001.zip",
  )
  t.assert.equal(
    await findExportArchive(dir, "étè", "A_001"),
    "ecotaxa__t__A_001_5c133ef0.zip",
  )

  // A safe id: one name, found.
  await writeFile(join(dir, "ecotaxa_GG45_5_2.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "GG45", "GG45_5_2"),
    "ecotaxa_GG45_5_2.zip",
  )
})
