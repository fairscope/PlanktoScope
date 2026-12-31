/*
 * What the segmenter says on `status/segmenter` (segmenter/planktoscope/segmenter). The bus keeps
 * none of it for whoever comes later. It keeps whether the segmenter works, on
 * `status/segmenter/running`.
 */

const KINDS = {
  Ready: "ready",
  Started: "started",
  "Calculating flat": "flat",
  Done: "done",
  Interrupted: "interrupted",
  Dead: "dead",
}
// Followed by what Python says of the exception
const EXCEPTION = "An exception was raised during the segmentation:"
const IMAGE = /^Segmenting image .*, image (\d+)\/(\d+)$/

const kindOf = (status) => {
  if (status.startsWith(EXCEPTION)) return "exception"
  if (IMAGE.test(status)) return "image"
  // Compared whole: the name of a file can hold "Done".
  return KINDS[status] ?? "unknown"
}

/**
 * { kind, status, image, noObjects }
 *
 *   kind        "ready" when its program has just started, "dead" when it ends;
 *               "started", "flat", then "image" for each image, while it works;
 *               "done", "interrupted" or "exception" at the end of a run; or "unknown"
 *   image       { index, total } of the image that it is at, or null
 *   noObjects   the folders of a run that is done in which no object was found
 */
export function readSegmenterStatus(message) {
  const status = String(message?.status ?? "")
  const kind = kindOf(status)
  const [, index, total] = IMAGE.exec(status) ?? []
  return {
    kind,
    status,
    image:
      kind === "image" ? { index: Number(index), total: Number(total) } : null,
    noObjects: kind === "done" ? (message.no_objects ?? []) : [],
  }
}

export const isWorking = (kind) => ["started", "flat", "image"].includes(kind)
