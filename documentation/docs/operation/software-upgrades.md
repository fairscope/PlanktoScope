# Update or reset the software

The way to change the version of a PlanktoScope depends on its model, because a v3.0 starts from an internal SSD and the older ones from a micro-SD card.

| Your PlanktoScope | How to change the version | Your data |
| --- | --- | --- |
| **v3.0**, 2026 software | [Update from the dashboard](#update-from-the-dashboard) | Kept. [A few settings](#after-an-update) are to set again |
| **v2.6 and older**, v2025.0.0 | [Rewrite the micro-SD card](#planktoscope-v26-and-older) | Erased, unless you copy them first |

The **Software Version** card, on the home page of the dashboard, tells which version you have. The latest release is on the [releases page](https://github.com/fairscope/PlanktoScope/releases/latest).

## Update from the dashboard

![The menu of the dashboard: 1 the button with the name of the PlanktoScope, 2 Update your PlanktoScope](images/update/menu.webp){ width="360" }

1. Open the menu with the name of your PlanktoScope, at the top right.
2. Choose **Update your PlanktoScope**. The **Software update** page opens, at [http://192.168.4.1/update](http://192.168.4.1/update).

What comes next depends on whether the PlanktoScope is connected to the internet, so follow the part below that fits. If you reach your PlanktoScope at another address than `192.168.4.1` (see [Connect to your PlanktoScope](connect.md)), use that address.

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

### After an update

1. Check the version on the **Software Version** card of the home page.
2. Open [http://192.168.4.1/ps/node-red-v2/dashboard/setup](http://192.168.4.1/ps/node-red-v2/dashboard/setup), choose your **Region** and your **Timezone** again, and click **Save Configuration**.
3. Before your next acquisition, run the [camera calibration](calibration.md#camera-calibration), check the magnification and the [pixel size](calibration.md#pixel-size), and check the fields of the Metadata page.

### Your data are safe

![Before, during and after an update: the new version is written to the system that is not running, and your data do not move](images/update/two-systems.webp)

The PlanktoScope keeps two copies of its system, and runs one of them. The update is written to the other, and the PlanktoScope switches to it when it restarts. Your acquisitions are stored apart and do not move.

??? info "What an update keeps, and what it does not"

    | | After an update |
    | --- | --- |
    | Acquisitions, segmentations, EcoTaxa zips | Kept |
    | Hardware version and pump calibration | Kept |
    | Name of the PlanktoScope and of its Wi-Fi | The same: they come from the Raspberry Pi |
    | Region | Lost: choose it again |
    | Time zone | Back to UTC: choose it again |
    | Camera calibration, pixel size, last values typed on the dashboard | To check |
    | Anything you installed or changed in the system | Gone |

    An update replaces the whole system. The data partition, which holds `/home/pi/`, stays.

If an installation fails, the PlanktoScope keeps running the version it had. It only accepts an update file that the PlanktoScope project has signed.

??? info "What each line of the page means"

    | Line | Meaning |
    | --- | --- |
    | **Operation** | `idle` when nothing runs, `installing` during an installation. **Install** is only available when it is `idle` and a version has been found or uploaded. |
    | **Last Error** | The reason why the last installation failed, or `none`. |
    | **Progress** | The progress of the installation. **Restart** becomes available when it ends. |
    | **version**, **build id**, **compatible** | The version found online or in the file you chose. |

## Back up your data and settings

An update does not need a backup. Make one before you [reinstall a v3.0](../setup/software/standard-install.md#reinstall-a-planktoscope-v30), and from time to time, because a disk can fail.

This is for the 2026 software. For a micro-SD card, see [Back up the SD card](clone-sd.md).

**Your data.** Open the file browser, [http://192.168.4.1/ps/data/browse/](http://192.168.4.1/ps/data/browse/), and download the folders `img`, `objects`, `clean` and `export`. Take `captures` too if you see it: it holds the still images taken outside an acquisition. See [Get your data out](your-data.md#copy-your-data-to-your-computer).

**Your hardware settings**, the pump calibration included:

1. Open [http://192.168.4.1/admin/cockpit/files](http://192.168.4.1/admin/cockpit/files) and log in with the [system login](../reference/software/architecture.md#log-in-to-the-system).
2. Open the folder `PlanktoScope`, in `/home/pi`.
3. Right-click `hardware.json` and choose **Download**.

**Your camera calibration** is quicker to run again than to copy, so do it after a reinstallation. Write down your pixel size if you measured it.

### Restore

Restore a backup only on the PlanktoScope it comes from, because the pump calibration belongs to one instrument. If you reinstalled the software, first [set the hardware version](../setup/software/standard-install.md#2-set-the-hardware-version).

1. In [http://192.168.4.1/admin/cockpit/files](http://192.168.4.1/admin/cockpit/files), open the folder `PlanktoScope`, click **Upload** and choose your `hardware.json`. Confirm with **Replace**.
2. In the [file browser](http://192.168.4.1/ps/data/browse/), upload the content of the folders you saved (`img`, `objects`, `clean`, `export`, `captures`) to the folders of the same name. Create the ones that are missing. For many files, use an [SFTP program](your-data.md#copy-your-data-to-your-computer).
3. Restart: menu with the name of your PlanktoScope, **Reboot**.

Your acquisitions are back on the **Segmentation** and **Validation** pages.

## PlanktoScope v2.6 and older

These PlanktoScopes run v2025.0.0 from a micro-SD card. The [release notes of v2026.0.1](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) say that it is not compatible with the PlanktoScope v2.6, and that this support will come in a later release. Keep v2025.0.0 until then.

![On a v2.6, the microSD card goes into the slot next to the label](images/sd-card/insert.webp){ width="400" }

The card of a v2.6, under the instrument.

Rewriting the card installs a version from scratch and erases everything on the card. Use it to repair a card, to start again from scratch, or to go back to an older version.

1. Copy your data to your computer.
2. Write down your settings and calibration values if you set them yourself.
3. Follow [Install the software](../setup/software/standard-install.md) with the image for your PlanktoScope.

If you have a second card, write the new version to it and keep the old card as it is. To go back, you only have to change cards.

To keep a full copy of a card, see [Back up the SD card](clone-sd.md).
