# Install the software

If your PlanktoScope came from FairScope, its software is already installed and you can go straight to [Connect to your PlanktoScope](../../operation/connect.md).

For any other, you write the PlanktoScope OS, the system that runs the instrument, to a micro-SD card from your computer. The PlanktoScope then starts from this card. A v3.0 keeps its software on an internal SSD, and has [its own instructions](#reinstall-a-planktoscope-v30) further down.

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

Keep the file as it is, without unzipping it.

!!! warning "v2026.0.1 is for the PlanktoScope v3.0 only"

    A v2.6 keeps v2025.0.0 until a release announces that it supports the v2.6, so do not write v2026.0.1 to its card ([release notes](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1)).

??? info "File names, other models and test versions"

    | Your PlanktoScope | File |
    | --- | --- |
    | v2.6 from FairScope | `PlanktoScope-OS-v2025.0.0+fairscope-latest.img.xz` |
    | v2.5, and other PlanktoScopes with the PlanktoScope HAT | `PlanktoScope-OS-v2025.0.0+planktoscopehat.img.xz` |
    | v2.1, and other PlanktoScopes with the Adafruit HAT | `PlanktoScope-OS-v2025.0.0+adafruithat.img.xz` |

    The same table with the documentation of each model: [Which software for which PlanktoScope](../index.md#which-software-for-which-planktoscope).

    The rest of this documentation describes the 2026 software. The pages written for v2025.0.0 are kept with that release, in the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/index.md).

    On the [releases page](https://github.com/fairscope/PlanktoScope/releases), the versions marked "Pre-release" are there to be tested. Use one only if you are ready to report the problems you meet. The [software specifications](../../reference/software/product-specs.md) list what each version supports, and the [changelog](../../reference/software/changelog.md) what changed.

## What you need

- A micro-SD card of 32 GB or more. The system takes its share, and your images need the rest.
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
6. Click **Next**. When asked whether to apply OS customisation settings, click **No**. The PlanktoScope does not need them, and wrong ones can stop it from working.
7. Confirm with **Yes**. Writing and checking take several minutes.
8. When Raspberry Pi Imager says it is finished, eject the card and remove it.

The screenshots come from version 1.8.5, in a drawn window. Yours may look different.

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
2. Switch the PlanktoScope on and wait a few minutes. The first start is slower than all the others.
3. Join its Wi-Fi network. With v2025.0.0, the network is named `pkscope-{machine-name}` and its password is `copepode`.
4. In your web browser, open [http://192.168.4.1](http://192.168.4.1).

A screen plugged into the Raspberry Pi shows nothing you can use, because the PlanktoScope OS has no desktop. The PlanktoScope is always used from the web browser of another device, a computer, a tablet or a phone.

## Answer the first-start questions

**With the 2026 software (PlanktoScope v3.0).** The first time you open the PlanktoScope's address, the dashboard shows a setup page, **Welcome to the PlanktoScope GUI**, that asks for two things:

![The setup page, with France and Europe/Paris chosen, and the Save Configuration button](../images/install/first-start.webp)

| Field | What to choose | What it sets |
| --- | --- | --- |
| **Region** | The country where you use the PlanktoScope | The Wi-Fi frequencies allowed there |
| **Timezone** | Your time zone | The local time of the PlanktoScope |

Click **Save Configuration**, and the dashboard opens its home page. You will not see the setup page again.

??? info "How the region works, and how to change it"

    Each country decides which Wi-Fi channels may be used, and how strong the signal may be.
    The PlanktoScope applies the rules of your region as soon as you choose it, then at each start. Until you choose, it follows none in particular.

    To change the region or the time zone, open [http://192.168.4.1/ps/node-red-v2/dashboard/setup](http://192.168.4.1/ps/node-red-v2/dashboard/setup), or add `/ps/node-red-v2/dashboard/setup` to the address of your PlanktoScope. Do it:

    - when you take the PlanktoScope to another country;
    - after a [software update](../../operation/software-upgrades.md#after-an-update), which loses the region.

    The time zone changes the local time only. The names of the images stay in UTC, whatever you choose. See [Times in your data](../../operation/your-data.md#times-in-your-data).

**With v2025.0.0.** The PlanktoScope may ask which version of the hardware it is running on.

![The home page of v2025.0.0 asks for the hardware version](../images/install/first-start-v2025.webp){ width="480" }

The image for the PlanktoScope HAT asks for the hardware version (v2.3, v2.5 or v2.6) on the home page of its dashboard. The `fairscope-latest` image is already set to v2.6.

## Reinstall a PlanktoScope v3.0

You will rarely need this. To change version, [update from the dashboard](../../operation/software-upgrades.md#update-from-the-dashboard). Reinstall only if the PlanktoScope no longer starts, or if you replaced its SSD.

!!! warning "Everything on the SSD is erased"

    [Back up your data and settings](../../operation/software-upgrades.md#back-up-your-data-and-settings) first, if the PlanktoScope still starts.

You need [PlanktoScopeOS-2026.0.1.img.xz](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.xz) (1.6 GB) and an SSD of 32 GB or more. The image takes 27.4 GB once written, and your data take the rest of the disk.

### 1. Write the image to the SSD

There are two ways, and the second leaves the PlanktoScope closed. Opening it is not described here, so ask FairScope first.

**With a USB adapter for NVMe SSD.** Take the SSD out, plug it into your computer with the adapter, and follow [Write the image to the card](#write-the-image-to-the-card), choosing the SSD in step 5.

**From a micro-SD card**, without taking the SSD out. The Raspberry Pi starts from the card when there is one, and writes the image to the SSD.

??? info "The steps from a micro-SD card"

    This uses the command line.

    1. With Raspberry Pi Imager, write **Raspberry Pi OS Lite (64-bit)** to a card of 8 GB or more. This time, use the customisation settings: set a user name and a password, and turn on SSH.

        Do not use a card that holds the PlanktoScope OS: its partitions have the same identifiers as those of the SSD, and the Raspberry Pi could mix them up.

    2. With the PlanktoScope switched off and unplugged, insert the card. Plug an Ethernet cable to a router with internet, and switch on.
    3. Open a session with `ssh`, at the address that the router gave to the Raspberry Pi.
    4. Check the name of the SSD, normally `nvme0n1`:

        ```sh
        lsblk -d -o NAME,SIZE,MODEL
        ```

        If yours has another name, use that name in step 6.

    5. Download the image and check it. The second command must answer `OK`. It uses the SHA-256 checksum that the [release page](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) gives for this file:

        ```sh
        curl -LO https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.img.xz
        echo "cc68b82b8add33b0180e48fa72e34668fef61287efe8623e2a088946518a6182  PlanktoScopeOS-2026.0.1.img.xz" | sha256sum -c
        ```

    6. Write it to the SSD. This erases the disk named after `of=/dev/`: check that it is the one of step 4.

        ```sh
        xzcat PlanktoScopeOS-2026.0.1.img.xz | sudo dd of=/dev/nvme0n1 bs=4M status=progress conv=fsync
        ```

    7. Type `sudo poweroff`, unplug the PlanktoScope and remove the card.

### 2. Set the hardware version

The image is the same for every instrument, so it does not know which PlanktoScope it is in. The first-start page does not ask either, and until you set the version, the pump and the focus do not work.

1. Switch the PlanktoScope on and [connect to it](../../operation/connect.md).
2. Open [http://192.168.4.1/factory](http://192.168.4.1/factory), before you answer the first-start questions.
3. Check that **hardware_version** reads `v3.0`. Leave the other fields as they are.
4. Click **Save**.
5. Open [http://192.168.4.1](http://192.168.4.1) and [answer the first-start questions](#answer-the-first-start-questions).

!!! warning "Do not click Save on a PlanktoScope that works"

    It puts the hardware settings back to the defaults of the version, the pump calibration included, and asks the first-start questions again. It also writes the memory chip of the HAT and saves the light and the bubbler as switched off.

### 3. Put your settings back

[Restore](../../operation/software-upgrades.md#restore) your backup if you have one, then run the [camera calibration](../../operation/calibration.md#camera-calibration). Without a backup, [calibrate the pump](../../operation/calibration.md#pump) too.

## Next

[Calibrate](../../operation/calibration.md) your PlanktoScope if you assembled it yourself, then do [your first acquisition](../../operation/first-acquisition.md).
