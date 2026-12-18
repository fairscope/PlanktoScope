# Release process

!!! tip "In short"

    - The software is published as **PlanktoScope OS**: one version number for everything that runs on the machine.
    - A version looks like `v2026.0.1`: year, release of the year, bug-fix number.
    - Use a **stable** release for your work. Pre-releases (`alpha`, `beta`) are for testing.
    - Each release is on the [releases page](https://github.com/fairscope/PlanktoScope/releases) with its notes. To install one, see [Update or reset the software](../../operation/software-upgrades.md).

## Version numbers

PlanktoScope OS gathers many programs: the dashboard, the hardware controller and the segmenter of the PlanktoScope project, and programs from other projects, such as the web server or the file browser. One PlanktoScope OS version stands for one exact combination of all of them.

Versions follow the calendar ([CalVer](https://calver.org/)): `v<year>.<minor>.<patch>`, with `-<modifier>` at the end for a pre-release.

| Part | Meaning | Example |
| --- | --- | --- |
| `year` | Year of the stable release | `v2026.0.0` is published in 2026 |
| `minor` | Starts at 0 each year. Goes up by 1 for each release with new functions or notable changes | `v2026.1.0` is the second such release of 2026 |
| `patch` | Starts at 0. Goes up by 1 for a release that only fixes bugs | `v2026.0.1` fixes bugs of `v2026.0.0` |
| `modifier` | Marks a pre-release: `alpha.N` or `beta.N`, with N starting at 0 | `v2024.0.0-alpha.2`, `v2024.0.0-beta.3` |

The hardware has its own version numbers (v2.5, v2.6, v3.0), which are independent. Which software runs on which hardware is in [Install the software](../../setup/software/standard-install.md#which-version-to-install) and in the [software specifications](./product-specs.md).

## From development to stable

| Stage | What it is | For whom |
| --- | --- | --- |
| `main` branch | The development version, changed every day. It can be broken | Developers |
| Alpha | A snapshot of `main`, tagged to be tested | Developers and advanced users |
| Beta | An alpha judged good enough to be tried by all users. From there on, only fixes of serious problems are added | Users who want to help test |
| Stable | A beta that passed its tests. It is the version to use for scientific work | Everyone |

The `software/beta` and `software/stable` branches of the repository point to the latest beta and stable versions.

Release dates cannot be promised: a version becomes stable when its tests are good, and the tests of a beta depend on volunteers. The aim is at least one stable release in the first half of each year, and at least one in the second half. Testing a beta on your PlanktoScope, and [reporting what you find](https://github.com/fairscope/PlanktoScope/issues), is one of the most useful ways to help.

## What a release contains

Each release on GitHub comes with its notes and these files:

| File | Use |
| --- | --- |
| `PlanktoScopeOS-<version>.img.xz` | The full system, to write on a card or a disk for a new installation |
| `PlanktoScopeOS-<version>.img.bmap` | The block map of the image. Optional: [bmaptool](https://github.com/yoctoproject/bmaptool) uses it to write the image faster |
| `PlanktoScopeOS-<version>.raucb` | The update bundle, to update a PlanktoScope from its **Update your PlanktoScope** page without losing its data |

Releases up to v2025.0.0 only have images, one per kind of electronics: see [Install the software](../../setup/software/standard-install.md#which-version-to-install).

What changed in each release is in the [changelog](./changelog.md).
