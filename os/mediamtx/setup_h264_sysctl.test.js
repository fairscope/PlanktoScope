import { execFile } from "node:child_process"
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

const script = fileURLToPath(import.meta.resolve("./setup_h264_sysctl.sh"))

const pi4 = {
  "net.core.rmem_max": "16777216",
  "net.core.rmem_default": "8388608",
  "net.ipv4.udp_mem": "65536 131072 262144",
  "net.core.netdev_max_backlog": "100000",
}

const pi5 = {
  "net.core.rmem_max": "33554432",
  "net.core.rmem_default": "16777216",
  "net.ipv4.udp_mem": "131072 262144 524288",
  "net.core.netdev_max_backlog": "250000",
}

test("network settings follow the Raspberry Pi model", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "h264-sysctl-"))
  t.after(() => rm(dir, { recursive: true }))

  const MODEL_FILE = join(dir, "model")
  const CONF_FILE = join(dir, "h264-stream.conf")

  // Stands in for the real sysctl, which would change this machine
  await writeFile(join(dir, "sysctl"), "#!/bin/sh\n")
  await chmod(join(dir, "sysctl"), 0o755)

  async function run(model) {
    // The device tree ends the name with a NUL and has no newline
    await writeFile(MODEL_FILE, `${model}\0`)
    await promisify(execFile)(script, {
      env: { PATH: `${dir}:${process.env.PATH}`, MODEL_FILE, CONF_FILE },
    })
    const lines = (await readFile(CONF_FILE, "utf8")).trim().split("\n")
    return Object.fromEntries(
      lines.filter((l) => !l.startsWith("#")).map((l) => l.split("=")),
    )
  }

  // Same system, moved from one model to the other
  t.assert.deepStrictEqual(await run("Raspberry Pi 4 Model B Rev 1.5"), pi4)
  t.assert.deepStrictEqual(await run("Raspberry Pi 5 Model B Rev 1.1"), pi5)
  t.assert.deepStrictEqual(await run("Raspberry Pi 4 Model B Rev 1.5"), pi4)
})

test("the settings are chosen each time the video server starts", async (t) => {
  const service = await readFile(
    fileURLToPath(import.meta.resolve("./mediamtx.service")),
    "utf8",
  )
  t.assert.match(
    service,
    /^ExecStartPre=-\/opt\/PlanktoScope\/os\/mediamtx\/setup_h264_sysctl\.sh$/m,
  )
})
