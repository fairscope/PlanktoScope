# Back up the SD card

![A card is copied to a file on your computer, and the file is written to a new card](images/sd-card/backup.webp)

The system of the PlanktoScope, your settings, your calibration and your acquisitions are all on one micro-SD card, no larger than a fingernail. Copy it whole to a file on your computer, and if the card fails one day, a new card written from this file brings the PlanktoScope back as it was.

This page is for the PlanktoScopes that run from a micro-SD card. A v3.0 keeps its system on an internal SSD, so it does not apply to it.

If you only want to keep your acquisitions, [copy your data](your-data.md#copy-your-data-to-your-computer) instead, which is faster and takes less space.

A copy is only good for the PlanktoScope it comes from, because it holds its calibration. To set up another one, [install the software](../setup/software/standard-install.md) from the release image.

## Make a copy

You need a computer with macOS or Linux, a card reader, and free space at least as large as the card.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The slot of the microSD card, next to the label under the instrument](images/sd-card/insert.webp)
**On a v2.6**, the slot is under the instrument, next to the label. Use tweezers to take the card out and to put it back.
</div>
<div markdown>
![The gold contacts face the label](images/sd-card/right-way.webp)
**On a v2.6**, put it back with its gold contacts towards the label.
</div>
</div>

The other models have their slot in another place, which the guides of the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5) and the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1) show.

1. [Shut the PlanktoScope down](user-interface.md#menu), unplug it, take the card out and put it in your computer.
2. Find the device name of the card: `diskutil list` on macOS, `sudo fdisk --list` on Linux. Pick the disk whose size matches the card, for example `/dev/disk4` on macOS or `/dev/sdb` on Linux. Check it twice: the next step reads the whole disk you name.
3. On macOS, unmount the card without ejecting it: `diskutil unmountDisk /dev/disk4`.
4. Copy the card to a compressed file. Replace `/dev/device` by the device name:

    ```sh
    sudo dd bs=4194304 if=/dev/device status=progress | xz > planktoscope-backup.img.xz
    ```

    This takes a while, up to an hour for a large card.

5. Eject the card and put it back in the PlanktoScope.

## Restore a copy

Write the `.img.xz` file to a card with Raspberry Pi Imager, as in [Write the image to the card](../setup/software/standard-install.md#write-the-image-to-the-card), choosing your copy instead of a release image. The card must be at least as large as the one you copied.
