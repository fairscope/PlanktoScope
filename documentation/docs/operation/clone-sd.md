# Back up the SD card

A copy of the whole micro-SD card keeps the system, your settings, your calibration and your acquisitions in one file. If the card fails, you write the copy to a new card and the PlanktoScope is back as it was.

This page is for PlanktoScopes that run from a micro-SD card. A PlanktoScope v3.0 keeps its system on an internal SSD.

To keep only your acquisitions, [copy your data](your-data.md#copy-your-data-to-your-computer) instead: it is faster and takes less space.

Use a copy for the PlanktoScope it comes from. To set up another PlanktoScope, [install the software](../setup/software/standard-install.md) from the release image: a copy would give it the calibration of the first one.

## Make a copy

You need a computer with macOS or Linux, a card reader, and free space at least as large as the card.

1. [Shut the PlanktoScope down](user-interface.md#menu), unplug it, take the card out and put it in your computer.
2. Find the device name of the card: `diskutil list` on macOS, `sudo fdisk --list` on Linux. Pick the disk whose size matches the card, for example `/dev/disk4` on macOS or `/dev/sdb` on Linux. Check it twice: the next step reads the whole disk you name.
3. On macOS, unmount the card without ejecting it: `diskutil unmountDisk /dev/disk4`.
4. Copy the card to a compressed file. Replace `/dev/device` by the device name:

    ```sh
    sudo dd bs=4194304 if=/dev/device status=progress | xz > planktoscope-backup.img.xz
    ```

    This takes a while: up to an hour for a large card.

5. Eject the card and put it back in the PlanktoScope.

## Restore a copy

Write the `.img.xz` file to a card with Raspberry Pi Imager, as in [Write the image to the card](../setup/software/standard-install.md#write-the-image-to-the-card), choosing your copy instead of a release image. The card must be at least as large as the one you copied.
