import { Worker } from "node:worker_threads"

/**
 * Runs `name(...args)`, exported by the file at `url`, in a thread of its own, and gives
 * what it gives. For a walk of the whole disk: the calls of node:fs that wait are several
 * times faster than the others when there are hundreds of thousands of files, and here
 * nothing else waits for them. What goes in and out is copied.
 */
export function inWorker(url, name, ...args) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("./in-worker.thread.js", import.meta.url),
      {
        workerData: { url: String(url), name, args },
      },
    )
    worker.once("message", resolve)
    worker.once("error", reject)
    worker.once("exit", (code) =>
      reject(new Error(`${name} ended without an answer (${code})`)),
    )
  })
}
