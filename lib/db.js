import { basename, dirname, extname, join, relative, isAbsolute } from "path"
import {
  opendir,
  readFile,
  access,
  constants,
  readdir,
  stat,
} from "fs/promises"
import { parse } from "csv-parse"
import { createReadStream } from "fs"
import { createHash } from "crypto"

export const DATA_PATH = "/home/pi/data"
export const PATH_ACQUISITION = join(DATA_PATH, "img")
export const PATH_SEGMENTATION = join(DATA_PATH, "objects")

export function getGalleryPath(path) {
  const path_relative = relative(DATA_PATH, path)
  if (isAbsolute(path_relative)) return null
  if (path_relative.startsWith("..")) return null
  return join("/ps/data/browse/files/", path_relative)
}

// "u": one "_" per character, as in Python, also outside the BMP (emoji).
const UNSAFE_FILE_NAME_CHARS = /[^A-Za-z0-9._-]/gu

// Same rule as safe_file_name_part in the segmenter (#102): every character
// other than ASCII letters, digits, ".", "_" and "-" becomes "_".
export function safeFileNamePart(text) {
  return String(text).replace(UNSAFE_FILE_NAME_CHARS, "_")
}

// First 8 hex digits of the SHA-256 of "<sample>\0<acquisition>" in UTF-8.
// Same as export_ids_hash in the segmenter.
export function exportIdsHash(sample_id, acquisition_id) {
  return createHash("sha256")
    .update(`${sample_id}\0${acquisition_id}`, "utf8")
    .digest("hex")
    .slice(0, 8)
}

// The segmenter names archives `ecotaxa_<sample>_<acq_suffix>.zip`, where
// acq_suffix is acquisition_id with a leading `<sample_id>_` stripped if
// present, then each part made safe. Spaces become "_" first, as in the
// segmenter and the folder names. If making a part safe changed a character,
// the name ends with `_<exportIdsHash>`, so that two different ids never share
// one archive (#102). Mirrors export_archive_file_name in
// segmenter/planktoscope/segmenter/__init__.py: keep both the same.
// With `{ safe: false }`, the name archives had before #102.
export function exportArchiveFileName(
  sample_id,
  acquisition_id,
  { safe = true } = {},
) {
  sample_id = String(sample_id).replaceAll(" ", "_")
  acquisition_id = String(acquisition_id).replaceAll(" ", "_")
  const acq_suffix = acquisition_id.startsWith(sample_id + "_")
    ? acquisition_id.slice(sample_id.length + 1)
    : acquisition_id
  if (!safe) return `ecotaxa_${sample_id}_${acq_suffix}.zip`
  const safe_sample = safeFileNamePart(sample_id)
  const safe_suffix = safeFileNamePart(acq_suffix)
  let name = `ecotaxa_${safe_sample}_${safe_suffix}`
  if (safe_sample !== sample_id || safe_suffix !== acq_suffix) {
    name += "_" + exportIdsHash(sample_id, acquisition_id)
  }
  return `${name}.zip`
}

// The file name of the acquisition's archive in export_dir, or null.
// Archives exported before #102 keep their raw name: look for it second.
export async function findExportArchive(export_dir, sample_id, acquisition_id) {
  const names = new Set([
    exportArchiveFileName(sample_id, acquisition_id),
    exportArchiveFileName(sample_id, acquisition_id, { safe: false }),
  ])
  for (const name of names) {
    try {
      await access(join(export_dir, name), constants.F_OK)
      return name
    } catch {}
  }
  return null
}

export async function listAcquisitions() {
  return recurseListAcquisitions(PATH_ACQUISITION)
}

async function recurseListAcquisitions(dir_path) {
  let acquisitions = []

  let fsdir

  try {
    fsdir = await opendir(dir_path)
  } catch (err) {
    if (err.code !== "ENOENT") throw err
    return acquisitions
  }

  for await (const d of fsdir) {
    if (!d.isDirectory()) continue

    const path = join(dir_path, d.name)
    const acquisition = await getAcquisitionFromPath(path)
    if (acquisition) {
      acquisitions.push(acquisition)
    } else {
      acquisitions.push(...(await recurseListAcquisitions(path)))
    }
  }

  return acquisitions
}

async function getAcquisitionMetadata(path) {
  const metadata_path = join(path, "metadata.json")

  let metadata = null

  try {
    metadata = JSON.parse(await readFile(metadata_path))
    metadata.sample_id = metadata.sample_id.toString()
    metadata.acq_id = metadata.acq_id.toString()
  } catch {}

  return metadata
}

async function getAcquisitionFromPath(path) {
  const metadata = await getAcquisitionMetadata(path)
  if (!metadata) return null

  const project_name = metadata.sample_project
  const sample_id =
    metadata.sample_id.split(metadata.sample_project + "_")[1] ||
    metadata.sample_id
  const acquisition_id =
    metadata.acq_id.split(sample_id + "_")[1] || metadata.acq_id
  const operator_name = metadata.sample_operator
  const acq_magnification = metadata.acq_magnification
  const is_segmented = await isAcquisitionSegmented(path)

  return {
    project_name,
    sample_id,
    acquisition_id,
    operator_name,
    acq_nb_frame: metadata.acq_nb_frame,
    is_segmented,
    path,
    gallery: getGalleryPath(path),
    interrupted: metadata.interrupted,
    date: metadata.acq_local_datetime,
    acq_magnification,
  }
}

async function isAcquisitionSegmented(path) {
  const segmentation_path = join(path, "done.txt")

  try {
    await access(segmentation_path, constants.F_OK)
  } catch {
    return false
  }

  return true
}

export async function listSegmentations() {
  return recurseListSegmentations(PATH_SEGMENTATION)
}

async function recurseListSegmentations(dir_path) {
  let segmentations = []

  let fsdir

  try {
    fsdir = await opendir(dir_path)
  } catch (err) {
    if (err.code !== "ENOENT") throw err
    return segmentations
  }

  for await (const d of fsdir) {
    if (!d.isDirectory()) continue

    const path = join(dir_path, d.name)
    const segmentation = await getSegmentationFromPath(path)
    if (segmentation) {
      segmentations.push(segmentation)
    } else {
      segmentations.push(...(await recurseListSegmentations(path)))
    }
  }

  return segmentations
}

async function readFirstDataRow(tsv_path) {
  const parser = createReadStream(tsv_path).pipe(
    parse({
      columns: true,
      from: 2,
      to: 2,
      escape: null,
      delimiter: "\t",
      skip_empty_lines: true,
    }),
  )

  for await (const record of parser) {
    return record
  }

  return null
}

async function getSegmentationFromPath(path) {
  let files, stats
  try {
    ;[files, stats] = await Promise.all([readdir(path), stat(path)])
  } catch {
    return null
  }

  let acq_nb_objects = 0
  let tsv_path

  for (const file of files) {
    const extension = extname(file).toLowerCase()
    if ([".jpeg", ".jpg"].includes(extension)) {
      acq_nb_objects += 1
      continue
    }

    if (extension === ".tsv" && file.toLowerCase().startsWith("ecotaxa_")) {
      tsv_path = join(path, file)
    }
  }
  if (!tsv_path) return null

  const tsv_row = await readFirstDataRow(tsv_path)
  if (!tsv_row) return null

  const acquisition_id = basename(path)
  const sample_id = basename(dirname(path))

  const export_filename = await findExportArchive(
    join(DATA_PATH, "export/ecotaxa"),
    sample_id,
    acquisition_id,
  )
  const export_url = export_filename
    ? `/api/files/export/ecotaxa/${export_filename}`
    : null

  return {
    project_name: tsv_row.sample_project,
    sample_id,
    acquisition_id,
    sample_operator: tsv_row.sample_operator,
    acq_nb_objects,
    acq_nb_frame: tsv_row.acq_nb_frame,
    acq_magnification: tsv_row.acq_magnification,
    process_pixel: tsv_row.process_pixel_size,
    path,
    gallery: getGalleryPath(path),
    export: export_url,
    date: stats.birthtime.toISOString(),
  }
}
