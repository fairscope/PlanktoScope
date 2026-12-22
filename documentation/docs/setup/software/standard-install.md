# Install the software

If your PlanktoScope came from FairScope, its software is already installed: go to [Connect to your PlanktoScope](../../operation/connect.md).

For any other, you write the PlanktoScope OS to a micro-SD card, from your computer.

## Which version to install

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![PlanktoScope v3.0](../images/models/v30.webp)
**v3.0**<br/>v2026.0.1, already installed<br/><br/>[Update from the dashboard](../../operation/software-upgrades.md)
</div>
<div markdown>
![PlanktoScope v2.6](../images/models/v26.webp)
**v2.6** from FairScope<br/>v2025.0.0<br/><br/>[Download the image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bfairscope-latest.img.xz) (1.4 GB)
</div>
<div markdown>
![PlanktoScope v2.5](../images/models/v25.webp)
**v2.5**, PlanktoScope HAT<br/>v2025.0.0<br/><br/>[Download the image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz) (1.4 GB)
</div>
<div markdown>
![PlanktoScope v2.1](../images/models/v21.webp)
**v2.1**, Adafruit HAT<br/>v2025.0.0<br/><br/>[Download the image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz) (1.4 GB)
</div>
</div>

You do not need to unzip the image.

!!! warning "v2026.0.1 is for the PlanktoScope v3.0 only"

    Do not write it to the card of a v2.6: keep v2025.0.0 until a release announces v2.6 support ([release notes](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1)).

??? info "File names, other models and test versions"

    | Your PlanktoScope | File |
    | --- | --- |
    | v2.6 from FairScope | `PlanktoScope-OS-v2025.0.0+fairscope-latest.img.xz` |
    | v2.5, and other PlanktoScopes with the PlanktoScope HAT | `PlanktoScope-OS-v2025.0.0+planktoscopehat.img.xz` |
    | v2.1, and other PlanktoScopes with the Adafruit HAT | `PlanktoScope-OS-v2025.0.0+adafruithat.img.xz` |

    The rest of this documentation describes the 2026 software. The pages for v2025.0.0 are kept with that release: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/index.md).

    Releases marked "Pre-release" on the [releases page](https://github.com/fairscope/PlanktoScope/releases) are test versions. Use them only if you are ready to report problems. The [software specifications](../../reference/software/product-specs.md) list what each version supports, and the [changelog](../../reference/software/changelog.md) what changed.

## What you need

- A micro-SD card. Choose 32 GB or more, to leave room for your data.
- A computer with a card reader (a micro-SD to SD or USB adapter may be needed).
- [Raspberry Pi Imager](https://www.raspberrypi.com/software/), free, for Windows, macOS and Linux.

## Write the image to the card

![Raspberry Pi Imager: 3 the device, 4 the operating system, 5 the storage, 6 Next](../images/install/imager.webp)

1. Download the image (`.img.xz` file) for your PlanktoScope, above.
2. Start Raspberry Pi Imager and plug the micro-SD card into your computer.
3. Click **Choose Device** and select **No filtering**.
4. Click **Choose OS**, then **Use custom**, and open the image you downloaded.

    ![The Operating System list, with Use custom at the end](../images/install/use-custom.webp)

5. Click **Choose Storage** and select your micro-SD card. Check that it is the card: everything on it will be erased.
6. Click **Next**. When asked whether to apply OS customisation settings, click **No**. These settings are not needed and wrong ones can stop the PlanktoScope from working.
7. Confirm with **Yes**. Writing and checking take several minutes.
8. When Raspberry Pi Imager says it is finished, eject the card and remove it.

These are screenshots of version 1.8.5, in a drawn window. Other versions can look different.

## Start the PlanktoScope

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Tweezers put the microSD card into its slot](../../operation/images/sd-card/insert.webp)
**Insert the card**, here on a v2.6.
</div>
<div markdown>
![The gold contacts face the label](../../operation/images/sd-card/right-way.webp)
**The right way round**: gold contacts towards the label.
</div>
</div>

1. With the PlanktoScope switched off and unplugged, insert the card into the Raspberry Pi.
2. Switch the PlanktoScope on and wait a few minutes: the first start is slower than the next ones.
3. Join its Wi-Fi network. With v2025.0.0, the network is named `pkscope-{machine-name}` and its password is `copepode`.
4. In your web browser, open [http://192.168.4.1](http://192.168.4.1).

You cannot use the PlanktoScope by plugging a screen into the Raspberry Pi: the PlanktoScope OS has no desktop. You always use it from a web browser on another device.

## Answer the first-start questions

**With the 2026 software (PlanktoScope v3.0).** The first time you open the PlanktoScope's address, the dashboard shows a setup page, **Welcome to the PlanktoScope GUI**, that asks for two things:

![The setup page, with France and Europe/Paris chosen, and the Save Configuration button](../images/install/first-start.webp)

| Field | What to choose | What it sets |
| --- | --- | --- |
| **Region** | The country where you use the PlanktoScope | The Wi-Fi frequencies allowed there |
| **Timezone** | Your time zone | The local time of the PlanktoScope |

Click **Save Configuration**. The dashboard then opens its home page. This page is shown once.

**With v2025.0.0.** Choose your hardware version.

![The home page of v2025.0.0 asks for the hardware version](../images/install/first-start-v2025.webp){ width="480" }

The image for the PlanktoScope HAT asks for the hardware version (v2.3, v2.5 or v2.6) on the home page of its dashboard. The `fairscope-latest` image is already set to v2.6.

## Next

[Calibrate](../../operation/calibration.md) your PlanktoScope if you assembled it yourself, then do [your first acquisition](../../operation/first-acquisition.md).
