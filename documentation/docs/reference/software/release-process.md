# How a release is made { #release-process }

!!! tip "In short"

    - A release is one version of **PlanktoScope OS**, the whole software of the machine. Its name looks like `v2026.0.1`: year, release of the year, bug-fix number.
    - **To use one:** [update a v3.0](../../operation/software-upgrades.md#update-from-the-dashboard), or [install the software](../../setup/software/standard-install.md#which-version-to-install) on another model.
    - **To make one:** follow the [six steps](#how-a-release-is-made). The files are made by hand, on a PlanktoScope: no GitHub workflow makes them.

The files, the tags and the tools on this page are those of v2026.0.1. The six steps make the next release, with the `main` branch.

## Make a release { #how-a-release-is-made }

You need:

- a PlanktoScope connected to the internet by [a cable to a router](../../operation/connect.md#cable-to-a-router), and a computer that opens a session on it with `ssh`;
- a disk for this PlanktoScope that you may erase;
- a second Raspberry Pi, with Raspberry Pi OS and a reader for this disk. Install `git`, `just`, `gdisk`, `bmaptool`, `zerofree` and Node.js (24.16 or later) on it: the commands of steps 1 and 4 use them, and do not install them;
- the help of a maintainer of the project, to be asked for first. To make a bundle (steps 2 and 3), the tools of the `main` branch need something that is not in the repository, and stop without it. Ask too what to do so that the PlanktoScopes already in service accept the new bundle.

The disk holds two copies of the system, A and B. You prepare the release on copy B, then restart on copy A to turn B into a file.

Each step links to its commands, on one page of the `main` branch.

1. **[Prepare the disk](https://github.com/fairscope/PlanktoScope/blob/main/docs/image/index.md#stage-0---create-disk)**, for each release: after step 4, neither copy can make a bundle any more. Both copies start with Raspberry Pi OS alone. Do not use a disk written with a full image: its data partition has grown to fill it, too large for step 4.
2. **[Make the Raspberry Pi OS bundle](https://github.com/fairscope/PlanktoScope/blob/main/docs/image/index.md#stage-1---create-raspberry-pi-os-bundle)**, when you have none made with the tools of `main`, or when the version of Raspberry Pi OS changes. On copy A, install the PlanktoScope software, restart, then make the bundle. The one published with v2026.0.1 does not fit: a system installed from `main` does not accept it.
3. **[Make the update bundle](https://github.com/fairscope/PlanktoScope/blob/main/docs/image/index.md#stage-2---create-planktoscope-os-bundle)**. If you skipped step 2, install the PlanktoScope software on copy A first, and restart. Then install the Raspberry Pi OS bundle on copy B, then the PlanktoScope software. Give the commit its tag, prepare copy B, restart on copy A and make the bundle.
4. **[Make the full image](https://github.com/fairscope/PlanktoScope/blob/main/docs/image/index.md#stage-3---create-image-file)**. Install the update bundle on both copies, empty the data partition, switch off, then put the disk in the reader and make the image from it.
5. **[Test the version](https://github.com/fairscope/PlanktoScope/issues/new?template=test-suite-run.md)** on a PlanktoScope, with the [test checklist](#test-checklist). The link opens a GitHub issue that holds the list: tick each line that works. You need a GitHub account.
6. **[Publish](https://github.com/fairscope/PlanktoScope/blob/main/docs/image/index.md#stage-5---publish-update)**. Create a GitHub release on the tag, with its notes and its [four files](#what-a-release-contains). Then give the address of the update bundle to the update server.

!!! warning "Three things to watch"

    - The installation script takes the `main` branch. To release another commit, put it in `/opt/PlanktoScope` first, then run `/opt/PlanktoScope/os/setup.sh`.
    - A released version cannot make a bundle: the tools it takes are removed from it.
    - Do not run PlanktoScope OS on the second Raspberry Pi. Its partitions would have the same identifiers as those of the disk in the reader.

### The tool of each step

| Step | Tool | What it does |
| --- | --- | --- |
| 1 | [`os/image/make-disk.js`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/image/make-disk.js) | Erases the disk, makes its six partitions, and writes Raspberry Pi OS on copies A and B |
| 2 | [`pkos create-rpios-bundle`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/pkos/pkos.js) | Downloads the Raspberry Pi OS named in [`os/RPIOS.env`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/RPIOS.env), writes it on the copy that is not running, and makes a bundle of it |
| 3 | [`os/setup.sh`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/setup.sh) | Installs the PlanktoScope software on the copy that is running |
| 3 | [`pkos prepare`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/pkos/pkos.js) | Cleans this copy, with [`postinstall.sh`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/postinstall.sh) then [`prepare-root.js`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/image/prepare-root.js): removes the logs, the development tools and what belongs to one machine, and puts the network settings and the time zone back to their defaults |
| 3 | [`pkos create-bundle`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/pkos/pkos.js) | Turns the copy that is not running into a `.raucb` file. The version you type here, without the `v`, is the one the PlanktoScope shows |
| 4 | [`os/image/prepare-data.js`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/image/prepare-data.js) | Erases the data partition: images, settings and calibrations |
| 4 | [`os/image/create-image.js`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/image/create-image.js) | Copies the disk to a file, checks its partitions, makes the block map and compresses the image |

`pkos` is a command of the repository, described in [`os/pkos`](https://github.com/fairscope/PlanktoScope/blob/v2026.0.1/os/pkos/README.md). The bundles are made and installed with [RAUC](https://rauc.readthedocs.io/).

### Test checklist

The [list](https://github.com/fairscope/PlanktoScope/blob/main/.github/ISSUE_TEMPLATE/test-suite-run.md) follows a whole session with a sample:

| Part | What you check |
| --- | --- |
| Display | The name on the screen of a v3.0 |
| Network | Access by a cable to the computer, by the Wi-Fi of the PlanktoScope, and by a router |
| Preview | Light, focus, pump, bubbler, camera calibration, live image |
| Metadata | The fields that each sampling gear opens, and the map |
| Acquisition | Each magnification, an acquisition of 10 images, Pause, Resume and Stop |
| Segmentation | The list of acquisitions, a segmentation, the deletion of an acquisition |
| Validation | Quality control, gallery, EcoTaxa export |
| EcoTaxa | The import of the zip |
| Administration | Reboot and shutdown |

The list has no line for the update itself, nor for the writing of the full image.

## What a release contains

| File of v2026.0.1 | Size | Use |
| --- | --- | --- |
| [PlanktoScopeOS-2026.0.1.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.raucb) | 1.3 GB | The update bundle: [updates a v3.0](../../operation/software-upgrades.md#update-from-the-dashboard) and keeps its acquisitions |
| [PlanktoScopeOS-2026.0.1.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.xz) | 1.6 GB | The full image: [reinstalls a v3.0](../../setup/software/standard-install.md#reinstall-a-planktoscope-v30) and erases its disk |
| [PlanktoScopeOS-2026.0.1.img.bmap](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.bmap) | 2 MB | The block map of the image. Optional: [bmaptool](https://github.com/yoctoproject/bmaptool) uses it to write the image faster |
| [PlanktoScopeOS-rpios-2026-10-06.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-rpios-2026-10-06.raucb) | 0.8 GB | Raspberry Pi OS alone, from which the version was built. For developers, but not for a system installed from `main`: see [step 2](#how-a-release-is-made) |

The notes of the release and the checksum of each file are on [its page](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1). What changed is in the [changelog](./changelog.md).

Releases up to v2025.0.0 only have images, one per kind of electronics: see [Install the software](../../setup/software/standard-install.md#which-version-to-install).

### How it reaches a PlanktoScope

| Way | What happens |
| --- | --- |
| [Online update](../../operation/software-upgrades.md#with-internet) | **Check for update** asks the update server, which answers with the update bundle of a release. The page offers it if its version is not the one that runs |
| [Offline update](../../operation/software-upgrades.md#without-internet) | You download the update bundle and choose it on the same page |
| [Reinstallation](../../setup/software/standard-install.md#reinstall-a-planktoscope-v30) | You write the full image to the disk |

An update goes to the copy of the system that is not running. The PlanktoScope uses it after a restart.

## Version numbers

PlanktoScope OS gathers many programs: the dashboard, the hardware controller and the segmenter of the PlanktoScope project, and programs from other projects, such as the web server or the file browser. One PlanktoScope OS version stands for one exact combination of all of them.

Versions follow the calendar ([CalVer](https://calver.org/)): `v<year>.<minor>.<patch>`, with `-<modifier>` at the end for a pre-release.

| Part | Meaning | Example |
| --- | --- | --- |
| `year` | Year of the stable release | `v2026.0.1` was published in 2026 |
| `minor` | Starts at 0 each year, since 2024. Goes up by 1 for each release with new functions or notable changes | `v2026.0.1` belongs to the first series of 2026 |
| `patch` | Starts at 0. Goes up by 1 for a release that only fixes bugs | `v2026.0.1` comes after `v2026.0.0` |
| `modifier` | Marks a pre-release: `alpha.N` or `beta.N`, with N starting at 0 | `v2024.0.0-alpha.2`, `v2024.0.0-beta.3` |

The hardware has its own version numbers (v2.5, v2.6, v3.0), which are independent. Which software runs on which hardware is in [Install the software](../../setup/software/standard-install.md#which-version-to-install) and in the [software specifications](./product-specs.md).

### Tags

Each version is a [tag](https://github.com/fairscope/PlanktoScope/tags) of the repository. Use it to get the code of a version.

| Versions | Tag |
| --- | --- |
| Since v2026.0.0-beta.1 | The version: `v2026.0.1` |
| From v2023.9.0 to v2026.0.0-beta.0 | `software/` and the version: `software/v2025.0.0` |
| v2.1 to v2.3 | The version: `v2.3` |

Other tags are not versions of PlanktoScope OS: `documentation/…` and `segmenter/…` mark this documentation or the segmenter alone, and `archive/…` keeps old work.

## From development to stable

| Stage | What it is | For whom |
| --- | --- | --- |
| `main` branch | The development version. It changes with each contribution and can be broken | Developers |
| Alpha | A first test version | Developers and advanced users |
| Beta | A later test version, before the stable one | Users who want to help test |
| Stable | The version to use for scientific work | Everyone |

Alphas and betas are marked **Pre-release** on the [releases page](https://github.com/fairscope/PlanktoScope/releases). Testing one, and [reporting what you find](https://github.com/fairscope/PlanktoScope/issues), is one of the most useful ways to help.

The branches `software/beta`, `software/stable`, `documentation/beta` and `documentation/stable` served an earlier way of publishing. They no longer move: they stay at `software/v2026.0.0-beta.0` for the first, and at v2025.0.0 for the three others.

### What GitHub does by itself

| Workflow | When | What it does |
| --- | --- | --- |
| [Checks](https://github.com/fairscope/PlanktoScope/actions/workflows/checks.yml) | Each pull request, each merge into `main` | Checks the style of the code and runs its tests, without a PlanktoScope |
| [Build the controller](https://github.com/fairscope/PlanktoScope/actions/workflows/build-controller.yml), [Build the segmenter](https://github.com/fairscope/PlanktoScope/actions/workflows/build-segmenter.yml), [Build the reporter](https://github.com/fairscope/PlanktoScope/actions/workflows/build-reporter.yml) | When a change touches this part | Checks this part. In spite of the name, no file is made |
| [publish-documentation](https://github.com/fairscope/PlanktoScope/actions/workflows/documentation-publish.yml) | Each merge into `main` that changes its pages | Publishes this site. It does not wait for a release |
| [release-channel-beta](https://github.com/fairscope/PlanktoScope/actions/workflows/release-channel-beta.yml) | The tag of a stable version or of a beta | Fails: one of the two checks it waits for is made by no workflow, and the branch `beta` it would move does not exist. The release does not need it |

The [other workflows](https://github.com/fairscope/PlanktoScope/tree/main/.github/workflows) of the repository do not run for a release. Some wait for tags and branches that are no longer used. The others are disabled in the settings of the repository, which their file does not show: GitHub writes "This workflow was disabled manually" on their page. Two of these name the tag of a version in their file:

- [release-channel-stable](https://github.com/fairscope/PlanktoScope/actions/workflows/release-channel-stable.yml), for the tag of a stable version;
- [build-os-bookworm](https://github.com/fairscope/PlanktoScope/actions/workflows/build-os-bookworm.yml), which built the images for the tags `software/v…`.
