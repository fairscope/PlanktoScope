# Install the software

![A micro-SD card being inserted](../../images/software/IMG_1532.jpg)

!!! tip "In short"

    1. Download [PlanktoScopeOS-2026.0.1.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.xz) (1.6 GB).
    2. Write it to a micro-SD card of 32 GB or more with [Raspberry Pi Imager](https://www.raspberrypi.com/software/): **Choose OS > Use custom**, and answer **No** to OS customisation.
    3. Put the card in the PlanktoScope, switch it on, wait two minutes, then [connect to it](../../operation/connect.md).
    
    Skip this page for a PlanktoScope v3.0 or a PlanktoScope from FairScope: the software is already installed.

A PlanktoScope runs its own operating system, the PlanktoScope OS, from a micro-SD card in its Raspberry Pi computer. This page explains how to write the PlanktoScope OS to a card and start it for the first time.

A PlanktoScope v3.0 keeps its system on an internal SSD, not on a micro-SD card, and this page does not apply to it.

If your PlanktoScope came from FairScope, the PlanktoScope OS is already installed: go to [Connect to your PlanktoScope](../../operation/connect.md). To move an installed PlanktoScope to a newer version, see [Update or reset the software](../../operation/software-upgrades.md).

## Which version to install

Install the latest release from the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest). Since 2026, one image works for every supported PlanktoScope: the software recognises a PlanktoScope v3.0 from its electronics board, and treats any other PlanktoScope as a v2.6.

| Version | Supported PlanktoScopes | Image to download |
| --- | --- | --- |
| v2026.0.1 | v3.0, v2.6 | [PlanktoScopeOS-2026.0.1.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.xz) (1.6 GB) |
| v2025.0.0 | v2.6 from FairScope | [PlanktoScope-OS-v2025.0.0+fairscope-latest.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bfairscope-latest.img.xz) (1.4 GB) |
| v2025.0.0 | v2.5, and other PlanktoScopes with the PlanktoScope HAT | [PlanktoScope-OS-v2025.0.0+planktoscopehat.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz) (1.4 GB) |
| v2025.0.0 | v2.1, and other PlanktoScopes with the Adafruit HAT | [PlanktoScope-OS-v2025.0.0+adafruithat.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz) (1.4 GB) |

Version numbers follow the pattern `year.minor.patch`: the year of the release, then a number that goes up with new features, then a number that goes up with bug fixes. The [software specifications](../../reference/software/product-specs.md) list what each version supports, and the [changelog](../../reference/software/changelog.md) what changed.

Releases marked "Pre-release" on GitHub are test versions. Use them only if you are ready to report problems.

## What you need

- A micro-SD card of at least 32 GB. The PlanktoScope OS takes about 21 GB; the rest holds your images, so a larger card lets you keep more data on the PlanktoScope.
- A computer with a card reader (a micro-SD to SD or USB adapter may be needed).
- [Raspberry Pi Imager](https://www.raspberrypi.com/software/), free, for Windows, macOS and Linux.

## Write the image to the card

1. Download the image (`.img.xz` file) of the version you chose. You do not need to unzip it.
2. Start Raspberry Pi Imager and plug the micro-SD card into your computer.
3. Click **Choose Device** and select **No filtering**.
4. Click **Choose OS**, then **Use custom**, and open the image you downloaded.
5. Click **Choose Storage** and select your micro-SD card. Check that it is the card: everything on it will be erased.
6. Click **Next**. When asked whether to apply OS customisation settings, click **No**. These settings are not needed and wrong ones can stop the PlanktoScope from working.
7. Confirm with **Yes**. Writing and checking take several minutes.
8. When Raspberry Pi Imager says it is finished, eject the card and remove it.

## Start the PlanktoScope

1. With the PlanktoScope switched off and unplugged, insert the card into the Raspberry Pi.
2. Switch the PlanktoScope on and wait two minutes.
3. [Connect to your PlanktoScope](../../operation/connect.md) and open its dashboard.

You cannot use the PlanktoScope by plugging a screen into the Raspberry Pi: the PlanktoScope OS has no desktop. You always use it from a web browser on another device.

## Answer the first-start questions

The first time you open the PlanktoScope's address, the dashboard shows a setup page that asks for two things:

- **Region**: the country where you use the PlanktoScope. It sets the Wi-Fi frequencies allowed there.
- **Timezone**: your time zone.

Click **Save Configuration**. The dashboard then opens its home page.

## Next

[Calibrate](../../operation/calibration.md) your PlanktoScope if you assembled it yourself, then do [your first acquisition](../../operation/first-acquisition.md).
