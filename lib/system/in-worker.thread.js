import { parentPort, workerData } from "node:worker_threads"

const { url, name, args } = workerData
// What fails here ends the thread, and is said by in-worker.js.
import(url)
  .then((module) => module[name](...args))
  .then((answer) => parentPort.postMessage(answer))
