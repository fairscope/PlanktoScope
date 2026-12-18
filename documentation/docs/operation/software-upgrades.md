# Update or reset the software

!!! tip "In short"

    1. Open the menu with the name of your PlanktoScope (top right) and choose **Update your PlanktoScope**.
    2. With internet: **Check for update**, **Install**, then **Restart**.
    3. Without internet: download [PlanktoScopeOS-2026.0.1.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.raucb) (1.3 GB) on a computer, choose it under **Offline update**, then **Install** and **Restart**.
    
    Coming from v2025.0.0 or older? Rewrite the card instead (below).

Keep your PlanktoScope on the [latest release](https://github.com/fairscope/PlanktoScope/releases/latest) of the PlanktoScope OS: new releases fix problems, and this documentation describes the latest one. To see which version you have, look at the **Software Version** card on the home page of the dashboard.

There are two ways to change the version:

| | Update from the dashboard | Rewrite the card |
| --- | --- | --- |
| When | From one 2026 version to a newer one | From v2025.0.0 or older to 2026, to go back to an older version, or to start from scratch |
| Your data and settings | Kept | Erased, unless you copy them first |
| What you need | The dashboard, and internet or the update file | A computer with a card reader |

All addresses on this page are written for a device on the PlanktoScope's Wi-Fi, where the PlanktoScope is at `192.168.4.1`. If you reach it at another address (see [Connect to your PlanktoScope](connect.md)), use that address instead.

## Update from the dashboard

Since 2026, the PlanktoScope keeps two copies of its system. An update is written to the copy that is not running, and the PlanktoScope switches to it when it restarts. Your acquisitions and your settings are stored apart from the system and are kept.

Open the menu with the name of your PlanktoScope (top right of the dashboard) and choose **Update your PlanktoScope**. The **Software update** page opens.

### With internet

The PlanktoScope must be connected to the internet, for example [by a cable to a router](connect.md#cable-to-a-router).

1. Under **Online update**, click **Check for update**. **Update available** shows **yes** if a newer version exists.
2. Click **Install** and wait until the progress reaches 100%.
3. Click **Restart**.

### Without internet

1. On a computer with internet, download the update file `PlanktoScopeOS-<version>.raucb` of the release you want, from the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest).
2. Connect the computer to the PlanktoScope, open the **Software update** page and, under **Offline update**, choose the file. Wait until it is uploaded.
3. Click **Install** and wait until the progress reaches 100%.
4. Click **Restart**.

After the restart, check the version on the **Software Version** card of the home page.

## Rewrite the card

This applies to PlanktoScopes that run from a micro-SD card. A PlanktoScope v3.0 keeps its system on an internal SSD: update it from the dashboard.

Rewriting the micro-SD card installs a version from scratch and erases everything on the card. Use it to move from v2025.0.0 or older to 2026, whose system is organised differently, or to go back to an older version.

1. [Copy your data](your-data.md#copy-your-data-to-your-computer) to your computer.
2. Write down your calibration values from the [Calibration page](calibration.md#the-calibration-page) if you set them yourself.
3. Follow [Install the software](../setup/software/standard-install.md) with the version you want.

If you have a second card, write the new version to it and keep the old card as it is: you can switch back by changing cards.

To keep a full copy of a card, see [Back up the SD card](clone-sd.md).
