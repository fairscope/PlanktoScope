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
  await writeFile(join(dir, "ecotaxa_it_s_2.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "it's", "it's_2"),
    "ecotaxa_it_s_2.zip",
  )

  // A safe id: one name, found.
  await writeFile(join(dir, "ecotaxa_GG45_5_2.zip"), "")
  t.assert.equal(
    await findExportArchive(dir, "GG45", "GG45_5_2"),
    "ecotaxa_GG45_5_2.zip",
  )
})
