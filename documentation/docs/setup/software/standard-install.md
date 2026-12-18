# Install the software

!!! tip "In short"

    - **PlanktoScope v3.0**: nothing to install. To get a newer version, [update from the dashboard](../../operation/software-upgrades.md).
    - **PlanktoScope v2.6 and older**: download the v2025.0.0 image for your electronics board from the [table below](#which-version-to-install), write it to a micro-SD card with [Raspberry Pi Imager](https://www.raspberrypi.com/software/) (**Choose OS > Use custom**, answer **No** to OS customisation), put the card in the PlanktoScope and switch it on.

A PlanktoScope runs its own operating system, the PlanktoScope OS. This page tells you which version your PlanktoScope can run, and how to write it to a micro-SD card.

If your PlanktoScope came from FairScope, the PlanktoScope OS is already installed: go to [Connect to your PlanktoScope](../../operation/connect.md).

## Which version to install

| Your PlanktoScope | Version | Image to download |
| --- | --- | --- |
| **v3.0** | v2026.0.1, already installed on its internal SSD | None. [Update from the dashboard](../../operation/software-upgrades.md). |
| **v2.6** from FairScope | v2025.0.0 | [PlanktoScope-OS-v2025.0.0+fairscope-latest.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bfairscope-latest.img.xz) (1.4 GB) |
| **v2.5**, and other PlanktoScopes with the PlanktoScope HAT | v2025.0.0 | [PlanktoScope-OS-v2025.0.0+planktoscopehat.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz) (1.4 GB) |
| **v2.1**, and other PlanktoScopes with the Adafruit HAT | v2025.0.0 | [PlanktoScope-OS-v2025.0.0+adafruithat.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz) (1.4 GB) |

!!! warning "v2026.0.1 is for the PlanktoScope v3.0 only"

    The [release notes of v2026.0.1](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) say that it is not compatible with the PlanktoScope v2.6, and that this support will come in a later release. Do not write v2026.0.1 to the card of a v2.6: keep v2025.0.0 until a release announces v2.6 support.

The rest of this documentation describes the 2026 software. The pages for v2025.0.0 are kept with that release: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/index.md).

Releases marked "Pre-release" on the [releases page](https://github.com/fairscope/PlanktoScope/releases) are test versions. Use them only if you are ready to report problems. The [software specifications](../../reference/software/product-specs.md) list what each version supports, and the [changelog](../../reference/software/changelog.md) what changed.

## What you need

- A micro-SD card. Choose 32 GB or more, to leave room for your data.
- A computer with a card reader (a micro-SD to SD or USB adapter may be needed).
- [Raspberry Pi Imager](https://www.raspberrypi.com/software/), free, for Windows, macOS and Linux.

## Write the image to the card

1. Download the image (`.img.xz` file) for your PlanktoScope from the table above. You do not need to unzip it.
2. Start Raspberry Pi Imager and plug the micro-SD card into your computer.
3. Click **Choose Device** and select **No filtering**.
4. Click **Choose OS**, then **Use custom**, and open the image you downloaded.
5. Click **Choose Storage** and select your micro-SD card. Check that it is the card: everything on it will be erased.
6. Click **Next**. When asked whether to apply OS customisation settings, click **No**. These settings are not needed and wrong ones can stop the PlanktoScope from working.
7. Confirm with **Yes**. Writing and checking take several minutes.
8. When Raspberry Pi Imager says it is finished, eject the card and remove it.

## Start the PlanktoScope

1. With the PlanktoScope switched off and unplugged, insert the card into the Raspberry Pi.
2. Switch the PlanktoScope on and wait a few minutes: the first start is slower than the next ones.
3. Join its Wi-Fi network. With v2025.0.0, the network is named `pkscope-{machine-name}` and its password is `copepode`.
4. In your web browser, open [http://192.168.4.1](http://192.168.4.1).

You cannot use the PlanktoScope by plugging a screen into the Raspberry Pi: the PlanktoScope OS has no desktop. You always use it from a web browser on another device.

## Answer the first-start questions

**With the 2026 software (PlanktoScope v3.0).** The first time you open the PlanktoScope's address, the dashboard shows a setup page, **Welcome to the PlanktoScope GUI**, that asks for two things:

| Field | What to choose | What it sets |
| --- | --- | --- |
| **Region** | The country where you use the PlanktoScope | The Wi-Fi frequencies allowed there |
| **Timezone** | Your time zone | The local time of the PlanktoScope |

Click **Save Configuration**. The dashboard then opens its home page. This page is shown once.

**With v2025.0.0.** The image for the PlanktoScope HAT asks for the hardware version (v2.3, v2.5 or v2.6) on the home page of its dashboard. The `fairscope-latest` image is already set to v2.6.

## Next

[Calibrate](../../operation/calibration.md) your PlanktoScope if you assembled it yourself, then do [your first acquisition](../../operation/first-acquisition.md).
