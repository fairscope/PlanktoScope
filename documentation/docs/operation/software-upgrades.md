# Update or reset the software

!!! tip "In short"

    On a PlanktoScope v3.0:

    1. Open the menu with the name of your PlanktoScope (top right) and choose **Update your PlanktoScope**.
    2. With internet: **Check for update**, **Install**, then **Restart**.
    3. Without internet: download [PlanktoScopeOS-2026.0.1.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.raucb) (1.3 GB) on a computer, choose it under **Offline update**, then **Install** and **Restart**.

    On a PlanktoScope v2.6 or older: keep v2025.0.0 (see [below](#planktoscope-v26-and-older)).

To see which version you have, look at the **Software Version** card on the home page of the dashboard. The latest release is on the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest).

| Your PlanktoScope | How to change the version | Your data and settings |
| --- | --- | --- |
| **v3.0**, 2026 software | [Update from the dashboard](#update-from-the-dashboard) | Kept |
| **v2.6 and older**, v2025.0.0 | [Rewrite the micro-SD card](#planktoscope-v26-and-older) | Erased, unless you copy them first |

All addresses on this page are written for a device on the PlanktoScope's Wi-Fi, where the PlanktoScope is at `192.168.4.1`. If you reach it at another address (see [Connect to your PlanktoScope](connect.md)), use that address instead.

## Update from the dashboard

Since 2026, the PlanktoScope keeps two copies of its system. An update is written to the copy that is not running, and the PlanktoScope switches to it when it restarts. Your acquisitions, your settings and your calibration are stored apart from the system and are kept.

Open the menu with the name of your PlanktoScope (top right of the dashboard) and choose **Update your PlanktoScope**. The **Software update** page opens. Its address is `http://192.168.4.1/update`.

![The Software update page before a check: Status, Actions, Online update and Offline update](images/dashboard/software-update.png){ width="560" }

### With internet

The PlanktoScope must be connected to the internet, for example [by a cable to a router](connect.md#cable-to-a-router).

1. Under **Online update**, click **Check for update**. **Update available** shows **yes** if a newer version exists, and the page shows its version.
2. Under **Actions**, click **Install** and wait until the progress reaches 100%.
3. Click **Restart**.

### Without internet

1. On a computer with internet, download the update file `PlanktoScopeOS-<version>.raucb` of the release you want, from the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest). For v2026.0.1, it is [PlanktoScopeOS-2026.0.1.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.raucb) (1.3 GB).
2. Connect the computer to the PlanktoScope, open the **Software update** page and, under **Offline update**, choose the file. Wait until **Upload** reaches 100%: the page then shows the version of the file.
3. Under **Actions**, click **Install** and wait until the progress reaches 100%.
4. Click **Restart**.

After the restart, check the version on the **Software Version** card of the home page.

### What the page shows

| Line | Meaning |
| --- | --- |
| **Operation** | `idle` when nothing runs, `installing` during an installation. **Install** is only available when it is `idle` and a version has been found or uploaded. |
| **Last Error** | The reason why the last installation failed, or `none`. |
| **Progress** | The progress of the installation. **Restart** becomes available when it ends. |
| **version**, **build id**, **compatible** | The version found online or in the file you chose. |

An update file is only accepted if it is signed by the PlanktoScope project. If an installation fails, the PlanktoScope keeps running the version it had.

## PlanktoScope v2.6 and older

These PlanktoScopes run v2025.0.0 from a micro-SD card. The [release notes of v2026.0.1](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) say that it is not compatible with the PlanktoScope v2.6, and that this support will come in a later release: keep v2025.0.0 until then.

Rewriting the card installs a version from scratch and erases everything on the card. Use it to repair a card, to start again from scratch, or to go back to an older version.

1. Copy your data to your computer.
2. Write down your settings and calibration values if you set them yourself.
3. Follow [Install the software](../setup/software/standard-install.md) with the image for your PlanktoScope.

If you have a second card, write the new version to it and keep the old card as it is: you can switch back by changing cards.

To keep a full copy of a card, see [Back up the SD card](clone-sd.md).
