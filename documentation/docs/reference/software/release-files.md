# Make the files of a release

Since PlanktoScope OS v2026, software updates are made and installed with [RAUC](https://github.com/fairscope/PlanktoScope/tree/main/os/rauc).
The disk of a PlanktoScope has 2 slots, A and B, and each of them can hold the whole operating system.

This page gives the commands, stage by stage, that make a PlanktoScope OS disk and its image from nothing. Skip the stages that you do not need, depending on the files you already have and on what you want to make.

- [Stage 0 - Create disk](#stage-0-create-disk)
- [Stage 1 - Create Raspberry Pi OS bundle](#stage-1-create-raspberry-pi-os-bundle)
- [Stage 2 - Create PlanktoScope OS bundle](#stage-2-create-planktoscope-os-bundle)
- [Stage 3 - Create image file](#stage-3-create-image-file)
- [Stage 4 - Flash disk with image](#stage-4-flash-disk-with-image)
- [Stage 5 - Publish update](#stage-5-publish-update)

## Stage 0 - Create disk

This stage gives a disk the right partitions, and installs Raspberry Pi OS on slots A and B.
You need it:

- if you do not have a disk with the right partitions;
- again for each release. [Stage 3](#stage-3-create-image-file) leaves the PlanktoScope OS bundle on both slots, and this system can no longer create a bundle, because `pkos prepare` removed the tools for it (`zerofree`, `squashfs-tools`).

Run these commands on a Raspberry Pi to which the disk is connected.

```sh
# If you don't have /opt/PlanktoScope
sudo install -d -o "$USER" -g "$USER" /opt/PlanktoScope && git clone https://github.com/fairscope/PlanktoScope.git /opt/PlanktoScope
cd /opt/PlanktoScope/os/image
just setup-dev

# List disk devices and copy appropriate device "PATH"
lsblk -d -o +path,ID,model
# Run the script ⚠️ it will erase everything on the device
sudo NODE_DEBUG=execa ./make-disk.js <DEVICEPATH>
```

You can now install the disk in a PlanktoScope. The folder [os/image](https://github.com/fairscope/PlanktoScope/tree/main/os/image) gives more details.

## Stage 1 - Create Raspberry Pi OS bundle

This stage makes a bundle of Raspberry Pi OS alone, the system on which the PlanktoScope software runs. You only need it if you do not have an up-to-date one. [RPIOS.env](https://github.com/fairscope/PlanktoScope/blob/main/os/RPIOS.env) names the version to use.

```sh
# Install the disk in the PlanktoScope
# Start PlanktoScope on slot A

# SSH
ssh pi@xxx

# Install PlanktoScope software
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/FairScope/PlanktoScope/HEAD/os/setup.sh)"
sudo pkos reboot A

# SSH
ssh pi@xxx

# Create bundle; RAUC_KEY is the signing key, see os/rauc/README.md#signing
sudo NODE_DEBUG=execa RAUC_KEY=/path/to/key.pem pkos create-rpios-bundle
# It will display the path of the raucb file

# From your computer; download the file
scp pi@xxx:/data/tmp/PlanktoScopeOS-rpios-yyyy-mm-dd.raucb .
```

## Stage 2 - Create PlanktoScope OS bundle

This stage makes the update bundle, the RAUC file that updates a PlanktoScope. The disk image of the next stage is made from it too.

```sh
# Start PlanktoScope on slot A

# From your computer; send RPIOS bundle to the PlanktoScope (if missing)
scp PlanktoScopeOS-rpios-yyyy-mm-dd.raucb pi@xxx:/data/tmp

# SSH
ssh pi@xxx

# Install Raspberry Pi OS bundle to slot B
rauc install /data/tmp/PlanktoScopeOS-rpios-yyyy-mm-dd.raucb

# Reboot to slot B
sudo pkos reboot B

# Install PlanktoScope software to slot B
# This will download and install from `main` branch
# If you want something else clone to `/opt/PlanktoScope` and run `/opt/PlanktoScope/os/setup.sh`
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/FairScope/PlanktoScope/HEAD/os/setup.sh)"
# Optional but it is recommended to create a release git tag
# git tag v2026.x.x
# git push -u origin v2026.x.x
sudo pkos reboot B

# Run prepare scripts
sudo NODE_DEBUG=execa pkos prepare

# Reboot to slot A
sudo pkos reboot A

# SSH
ssh pi@xxx

# Create bundle; RAUC_KEY is the signing key, see os/rauc/README.md#signing
sudo NODE_DEBUG=execa RAUC_KEY=/path/to/key.pem pkos create-bundle /dev/nvme0n1 B 2026.x.x
# It will display the path of the raucb file

# From your computer; download the file
scp pi@xxx:/data/tmp/PlanktoScopeOS-2026.x.x.raucb .
```

## Stage 3 - Create image file

This stage makes the full image, a file that holds a whole PlanktoScope OS disk and that you can write to other disks. Start from a disk made at [Stage 0 - Create disk](#stage-0-create-disk), whose `DATA` partition is still 5GB. On a disk flashed with an image file, this partition has already been expanded.

```sh
# Start PlanktoScope on slot A
ssh pi@xxx

# From your computer; send PlanktoScope OS bundle to the PlanktoScope (if missing)
scp PlanktoScopeOS-2026.x.x.raucb pi@xxx:/data/tmp

# Install bundle to slot B
rauc install /data/tmp/PlanktoScopeOS-2026.x.x.raucb

# Reboot to slot B
sudo pkos reboot B
ssh pi@xxx

# Install bundle to slot A
rauc install /data/tmp/PlanktoScopeOS-2026.x.x.raucb

# Reboot to slot A
sudo pkos reboot A
ssh pi@xxx

# Prepare /data for image
sudo NODE_DEBUG=execa /opt/PlanktoScope/os/image/prepare-data.js

# Poweroff
sudo poweroff
```

Put the disk in an NVMe or SD card reader.

```sh
# Create the disk image file
version=2026.x.x
device=/dev/device # Find with lsblk -d -o +path,ID,model
cd os/image
sudo NODE_DEBUG=execa ./create-image.js "$device" PlanktoScopeOS-"$version".img
```

You get two files, `PlanktoScopeOS-$version.img.xz` and `PlanktoScopeOS-$version.img.bmap`.

## Stage 4 - Flash disk with image

Put the disk in an NVMe or SD card reader.

```sh
version=2026.x.x
device=/dev/device # Find with lsblk -d -o +path,ID,model
sudo bmaptool copy PlanktoScopeOS-"$version".img.xz "$device" --bmap PlanktoScopeOS-"$version".img.bmap
# or
xzcat PlanktoScopeOS-"$version".img.xz | sudo dd of="$device" bs=4M conv=fsync status=progress
```

A PlanktoScope with a disk just flashed does not work until you open its `/factory` page and [set the hardware version](../../setup/software/standard-install.md#2-set-the-hardware-version).

## Stage 5 - Publish update

You now have four files:

* `PlanktoScopeOS-rpios-yyyy-mm-dd.raucb`
* `PlanktoScopeOS-"$version".raucb`
* `PlanktoScopeOS-"$version".img.bmap`
* `PlanktoScopeOS-"$version".img.xz`

Create a GitHub release and attach the 4 files to it.

Then copy the download link of the `PlanktoScopeOS-"$version".raucb` file into the code of the update server, the [backend](https://github.com/fairscope/backend/blob/main/server.js). When you push this change, the backend is deployed again, and the PlanktoScopes can update to the new bundle.
