# OS

This directory contains a `setup.sh` script which you can run on an installation of the Raspberry Pi OS in order to setup the PlanktoScope OS.

## Usage

### Setup

For how the PlanktoScope OS image is built, please refer to [`image/README.md`](image/README.md).

### SD card cloning

To copy a card to a file and write it to another card, see [Back up the SD card](https://docs.planktoscope.community/operation/clone-sd/).

## Develop

### Rules

Name config files according to their file format. For example `cockpit.init` instead of `cockpit.conf`.

Lint files in `just test`, we use [config-file-validator](https://github.com/Boeing/config-file-validator) which supports a lot of file format but if a better tool can be used, do it.
