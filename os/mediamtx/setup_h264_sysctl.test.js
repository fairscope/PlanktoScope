import { execFile } from "node:child_process"
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

const script = fileURLToPath(import.meta.resolve("./setup_h264_sysctl.sh"))

// udp_mem is counted in memory pages: 256 MB, 512 MB and 1 GB on both models
const pi4 = {
  "net.core.rmem_max": "16777216",
  "net.core.rmem_default": "8388608",
  "net.ipv4.udp_mem": "65536 131072 262144",
  "net.core.netdev_max_backlog": "100000",
}

const pi5 = {
  "net.core.rmem_max": "33554432",
  "net.core.rmem_default": "16777216",
  "net.ipv4.udp_mem": "16384 32768 65536",
  "net.core.netdev_max_backlog": "250000",
}

async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), "h264-sysctl-"))
  t.after(() => rm(dir, { recursive: true }))

  const MODEL_FILE = join(dir, "model")
  const CONF_FILE = join(dir, "h264-stream.conf")
  const calls = join(dir, "sysctl-calls")

  async function command(name, body) {
    await writeFile(join(dir, name), `#!/bin/sh\n${body}\n`)
    await chmod(join(dir, name), 0o755)
  }

  // Stands in for the real sysctl, which would change this machine
  await command("sysctl", `echo "$@" >>"${calls}"`)

  async function run({ model, page }) {
    // The device tree ends the name with a NUL and has no newline
    if (model) await writeFile(MODEL_FILE, `${model}\0`)
    await command("getconf", `[ "$*" = PAGESIZE ] && echo ${page}`)
    await rm(calls, { force: true })
    const { stderr } = await promisify(execFile)(script, {
      env: { PATH: `${dir}:${process.env.PATH}`, MODEL_FILE, CONF_FILE },
    })
    t.assert.strictEqual(await readFile(calls, "utf8"), `-p ${CONF_FILE}\n`)
    const lines = (await readFile(CONF_FILE, "utf8")).trim().split("\n")
    const settings = Object.fromEntries(
      lines.filter((l) => !l.startsWith("#")).map((l) => l.split("=")),
    )
    return { settings, stderr }
  }

  return { command, run, CONF_FILE }
}

const model4 = { model: "Raspberry Pi 4 Model B Rev 1.5", page: 4096 }
const model5 = { model: "Raspberry Pi 5 Model B Rev 1.1", page: 16384 }

test("network settings follow the Raspberry Pi model", async (t) => {
  const { run } = await setup(t)

  // Same system, moved from one model to the other
  t.assert.deepStrictEqual(await run(model4), { settings: pi4, stderr: "" })
  t.assert.deepStrictEqual(await run(model5), { settings: pi5, stderr: "" })
  t.assert.deepStrictEqual(await run(model4), { settings: pi4, stderr: "" })
})

test("an unknown model is logged and gets the lower settings", async (t) => {
  const { run } = await setup(t)

  const { settings, stderr } = await run({ page: 4096 })
  t.assert.deepStrictEqual(settings, pi4)
  t.assert.match(stderr, /^Cannot read the Raspberry Pi model from /m)
})

test("a failure is reported to the service", async (t) => {
  const { command, run, CONF_FILE } = await setup(t)

  await command("sysctl", "exit 1")
  await t.assert.rejects(run(model5), { code: 1 })

  // The file cannot be written: an older one must not be applied instead
  await command("sysctl", "exit 0")
  await rm(CONF_FILE)
  await mkdir(CONF_FILE)
  await t.assert.rejects(run(model5), { code: 1 })
})

test("the settings are chosen each time the video server starts", async (t) => {
  const service = await readFile(
    fileURLToPath(import.meta.resolve("./planktoscope-org.h264-sysctl.service")),
    "utf8",
  )
  t.assert.match(service, /^Type=oneshot$/m)
  t.assert.match(service, /^ExecStart=\/opt\/PlanktoScope\/os\/mediamtx\/setup_h264_sysctl\.sh$/m)
  // Started by the video server, which waits for it but starts even if it fails
  t.assert.match(service, /^Before=mediamtx\.service$/m)
  t.assert.match(service, /^WantedBy=mediamtx\.service$/m)
  // It would run once only
  t.assert.doesNotMatch(service, /^RemainAfterExit=/m)
})
