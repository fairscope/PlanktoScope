#!/usr/bin/env node

import { fileURLToPath } from "node:url"
import { join } from "node:path"
import { readFile, writeFile, rm, mkdir } from "node:fs/promises"
import { X509Certificate, createPrivateKey } from "node:crypto"

import { parse, stringify } from "ini"
import { $ } from "../../lib/exec.js"

import {
  getBootPartitionNumber,
  getRaucSlot,
  getBootedSlot,
  getInactiveSlot,
} from "../rauc/rauc.js"
import { getBootedPartitionNumber } from "../image/rpi.js"
import { getBlockDevices, getBootedDevice, umount } from "../image/lib.js"
import { prepareRoot } from "../image/prepare-root.js"
import { mount_active_firmware } from "../image/mount-firmware.js"
import {
  create_firmwarefs,
  create_rootfs,
  default_bootnames,
  getPartitions,
  updateMountpoints,
} from "../image/planktoscope.js"
import {
  setupRaspberryPiOSDevice,
  teardownRaspberryPiOSDevice,
  RPIOS,
} from "../image/rpios.js"

const device = await getBootedDevice()

if (import.meta.main) {
  const [, , command, ...args] = process.argv
  if (command === "reboot") {
    const [slot] = args
    if (!slot) {
      throw new Error("reboot A|B")
    }
    await reboot(slot)
  } else if (command === "slot") {
    console.log(await slot())
  } else if (command === "prepare") {
    await prepare()
  } else if (command === "install-rpios") {
    const [device_path, bootname] = args
    if (!device_path || !bootname) {
      throw new Error("install-rpi-os /dev/device A|B")
    }

    await installRaspberryPiOSToSlot(device_path, bootname)
  } else if (command === "create-bundle") {
    const [device_path, bootname, version] = args
    if (!device_path || !bootname) {
      throw new Error("create-bundle /dev/device A|B [version]")
    }
    await assertNotBootedSlot(device_path, bootname)
    const bundle_path = await createBundle(device_path, bootname, version)
    console.log(bundle_path)
  } else if (command === "create-rpios-bundle") {
    const bootname = await getInactiveSlot()
    await assertNotBootedSlot(device, bootname)
    await installRaspberryPiOSToSlot(device, bootname)
    const bundle_path = await createBundle(device, bootname, `rpios-${RPIOS.RPIOS_REFERENCE}`)
    console.log(bundle_path)
  } else {
    throw new Error(`Unknwon command "${command}".`)
  }
}

async function assertNotBootedSlot(device_path, bootname) {
  const booted_slot = await getBootedSlot()
  if (device_path === device && bootname === booted_slot) {
    throw new Error(
      `Cannot create a bundle for booted ${device} ${bootname} slot.`,
    )
  }
}

async function reboot(slot) {
  await $`reboot ${await getBootPartitionNumber(slot)}`
}

async function slot() {
  const n = await getBootedPartitionNumber()
  return await getRaucSlot(n)
}

async function prepare() {
  await mount_active_firmware()

  await $({
    shell: true,
    stdio: "inherit",
  })`/opt/PlanktoScope/os/postinstall.sh`
  await prepareRoot()
  console.log(
    `✅ Ready, you can reboot to slot ${(await slot()) === "A" ? "B" : "A"}`,
  )
}

// The signing key is never stored in the repository.
// RAUC_KEY is a file path or a PKCS#11 URI (for example a YubiKey).
// RAUC_CERT defaults to the certificate shipped in the repository.
async function getSigningCredentials() {
  const key = process.env.RAUC_KEY
  if (!key) {
    throw new Error("RAUC_KEY is not set. See os/rauc/README.md#signing")
  }
  const cert =
    process.env.RAUC_CERT ||
    fileURLToPath(import.meta.resolve("../rauc/planktoscope-rauc-cert.pem"))
  const x509 = new X509Certificate(await readFile(cert))

  // Check that key and certificate match before the slow partition copy
  if (!key.startsWith("pkcs11:")) {
    const private_key = createPrivateKey(await readFile(key))
    if (!x509.checkPrivateKey(private_key)) {
      throw new Error(
        `RAUC_KEY does not match ${cert}. To sign with the previous key, set RAUC_CERT. See os/rauc/README.md#key-rotation`,
      )
    }
  }

  return { cert, key }
}

async function createBundle(device, bootname, version) {
  // Fail early, before copying partitions
  const { cert, key } = await getSigningCredentials()

  const date = new Date().toISOString()
  const build = date
  version ??= date.split("T")[0]

  const partitions = await getBlockDevices(device)

  const manifest = parse(
    await readFile(
      fileURLToPath(import.meta.resolve("../rauc/manifest.ini")),
      "utf8",
    ),
  )

  const tmpdir = "/data/tmp"
  const bundle_dir = join(tmpdir, "rauc-bundle")
  await rm(bundle_dir, {
    recursive: true,
    force: true,
  })
  await mkdir(bundle_dir, { recursive: true })
  const manifest_path = join(bundle_dir, "manifest.raucm")
  manifest.update.build = build
  manifest.update.version = version
  await writeFile(manifest_path, stringify(manifest))

  const part_firmware = partitions.find(
    (part) => part.partlabel === `FIRMWARE_${bootname}`,
  )
  const part_root = partitions.find(
    (part) => part.partlabel === `ROOT_${bootname}`,
  )

  const bundle_path = join(tmpdir, `PlanktoScopeOS-${version}.raucb`)
  try {
    await $`dd if=${part_firmware.path} of=${join(bundle_dir, manifest.image.FIRMWARE.filename)} bs=64M`

    // TODO: Consider creating an img file instead with "mkfs.ext4 rootfs.img"
    // mount it as loop device "mount -o loop rootfs.img /mnt"
    // then rsync files into it
    const root_img = join(bundle_dir, manifest.image.ROOT.filename)
    await $`dd if=${part_root.path} of=${root_img} bs=64M`
    await $`e2fsck -fn ${root_img}`
    await $`zerofree ${root_img}`
    await $`fallocate --dig-holes ${root_img}`
    await $`e2fsck -fn ${root_img}`
    await $`rauc --cert ${cert} --key ${key} bundle ${bundle_dir} ${bundle_path}`
  } finally {
    await rm(bundle_dir, {
      recursive: true,
      force: true,
    })
  }
  return bundle_path
}

export async function installRaspberryPiOSToSlot(device, bootname) {
  let partitions = await getPartitions(device)

  await umount(partitions[`FIRMWARE_${bootname}`].path)
  await umount(partitions[`ROOT_${bootname}`].path)

  let rpios_device, rpios_partitions
  try {
    ;[rpios_device, rpios_partitions] = await setupRaspberryPiOSDevice()

    // bootfs
    const rpios_bootfs = rpios_partitions["bootfs"]
    await create_firmwarefs(partitions[`FIRMWARE_${bootname}`], rpios_bootfs)

    // rootfs
    const rpios_rootfs = rpios_partitions["rootfs"]
    await create_rootfs(partitions[`ROOT_${bootname}`], rpios_rootfs)

    partitions = await getPartitions(device)

    for (const bootname of default_bootnames) {
      await $`mount -o remount,rw ${partitions[`FIRMWARE_${bootname}`].path}`
    }

    // TODO: Ideally installing RPI OS on slot A does not touch slot B
    // and vice versa
    await updateMountpoints(device, rpios_partitions)
  } finally {
    await $`sync`
    await umount(partitions[`FIRMWARE_${bootname}`].path)
    await umount(partitions[`ROOT_${bootname}`].path)
    rpios_device && (await teardownRaspberryPiOSDevice(rpios_device))
  }
}
