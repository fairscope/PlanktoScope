# Update or reset the software

| Your PlanktoScope | How to change the version | Your data and settings |
| --- | --- | --- |
| **v3.0**, 2026 software | [Update from the dashboard](#update-from-the-dashboard) | Kept |
| **v2.6 and older**, v2025.0.0 | [Rewrite the micro-SD card](#planktoscope-v26-and-older) | Erased, unless you copy them first |

To see which version you have, look at the **Software Version** card on the home page of the dashboard. The latest release is on the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest).

## Update from the dashboard

![The menu of the dashboard: 1 the button with the name of the PlanktoScope, 2 Update your PlanktoScope](images/update/menu.webp){ width="360" }

1. Open the menu with the name of your PlanktoScope, at the top right.
2. Choose **Update your PlanktoScope**. The **Software update** page opens, at [http://192.168.4.1/update](http://192.168.4.1/update).

Then follow the part below that fits: with or without internet. If you reach your PlanktoScope at another address than `192.168.4.1` (see [Connect to your PlanktoScope](connect.md)), use that address.

### With internet

The PlanktoScope must be connected to the internet, for example [by a cable to a router](connect.md#cable-to-a-router).

![The Software update page: 1 Check for update, 2 Install, 3 Restart](images/update/page-online.webp)

1. Under **Online update**, click **Check for update**. **Update available** shows **yes** if a newer version exists, and the page shows its version.
2. Under **Actions**, click **Install** and wait until the progress reaches 100%.
3. Click **Restart**.

### Without internet

On a computer with internet, first download the update file of the release: [PlanktoScopeOS-2026.0.1.raucb](https://github.com/fairscope/PlanktoScope/releases/download/v2026.0.1/PlanktoScopeOS-2026.0.1.raucb) (1.3 GB) for v2026.0.1. For another version, take the `PlanktoScopeOS-<version>.raucb` file of the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest). Then connect the computer to the PlanktoScope.

![The Software update page: 1 Choose File, 2 Install, 3 Restart](images/update/page-offline.webp)

1. Under **Offline update**, choose the file. Wait until **Upload** reaches 100%: the page then shows the version of the file.
2. Under **Actions**, click **Install** and wait until the progress reaches 100%.
3. Click **Restart**.

After the restart, check the version on the **Software Version** card of the home page.

### Your data are safe

![Before, during and after an update: the new version is written to the system that is not running, and your data and settings do not move](images/update/two-systems.webp)

The PlanktoScope keeps two copies of its system. The update is written to the copy that is not running, and the PlanktoScope switches to it when it restarts. Your acquisitions, your settings and your calibration are stored apart and are kept.

If an installation fails, the PlanktoScope keeps running the version it had. An update file is only accepted if it is signed by the PlanktoScope project.

??? info "What each line of the page means"

    | Line | Meaning |
    | --- | --- |
    | **Operation** | `idle` when nothing runs, `installing` during an installation. **Install** is only available when it is `idle` and a version has been found or uploaded. |
    | **Last Error** | The reason why the last installation failed, or `none`. |
    | **Progress** | The progress of the installation. **Restart** becomes available when it ends. |
    | **version**, **build id**, **compatible** | The version found online or in the file you chose. |

## PlanktoScope v2.6 and older

These PlanktoScopes run v2025.0.0 from a micro-SD card. The [release notes of v2026.0.1](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) say that it is not compatible with the PlanktoScope v2.6, and that this support will come in a later release: keep v2025.0.0 until then.

![On a v2.6, the microSD card goes into the slot next to the label](images/sd-card/insert.webp){ width="400" }

The card of a v2.6, under the instrument.

Rewriting the card installs a version from scratch and erases everything on the card. Use it to repair a card, to start again from scratch, or to go back to an older version.

1. Copy your data to your computer.
2. Write down your settings and calibration values if you set them yourself.
3. Follow [Install the software](../setup/software/standard-install.md) with the image for your PlanktoScope.

If you have a second card, write the new version to it and keep the old card as it is: you can switch back by changing cards.

To keep a full copy of a card, see [Back up the SD card](clone-sd.md).
