# Troubleshooting

This page lists the problems met so far with a PlanktoScope, and what to do for each. If yours is not there, or if the steps do not help, [ask for help](#ask-for-help).

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    1. Reload the page in your web browser.
    2. Restart the PlanktoScope: menu with its name (top right), then **Reboot**. Wait two minutes.
    3. Still stuck? [Ask for help](#ask-for-help) with your model, your software version and a screenshot.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px;font-size:15px;line-height:1.4;margin:0 0 16px" markdown>
<div markdown>
![The Wi-Fi of the PlanktoScope in a list](images/connection.webp)
**[Connection](#connection)**<br/>I cannot reach the PlanktoScope
</div>
<div markdown>
![A red light: plugged in, but off](images/button-red.webp)
**[Power and dashboard](#power-and-dashboard)**<br/>It does not start or react
</div>
<div markdown>
![A blurry image](images/images.webp)
**[Images and results](#acquisition-and-segmentation)**<br/>They look wrong
</div>
<div markdown>
![The Storage card of the home page](images/data.webp)
**[Data](#data)**<br/>Storage, download, EcoTaxa
</div>
<div markdown>
![The Software update page](images/update.webp)
**[Update](#update)**<br/>It does not work
</div>
</div>

## Connection

### I do not see the PlanktoScope Wi-Fi

- Wait two minutes after the PlanktoScope starts, because its Wi-Fi does not appear at once.
- Come closer. The Wi-Fi uses the 5 GHz band, which has a shorter range than 2.4 GHz.
- Check that your device has 5 GHz Wi-Fi. A device that only has 2.4 GHz does not see this network. Connect by cable instead, as described in [Connect to your PlanktoScope](../operation/connect.md).
- Look for the right name. The network is named `PlanktoScope {machine-name}` with the 2026 software, and `pkscope-{machine-name}` with v2025.0.0.

### I am on the Wi-Fi, but the dashboard does not open

- Type the full address, with `http://` and not `https://`: `http://192.168.4.1`.
- If your phone or computer warns that this Wi-Fi has no internet, choose to stay connected. A phone may otherwise go back to its mobile data.
- A name such as `http://planktoscope-{machine-name}.local` does not work everywhere. Some phones, Windows 10 and Linux browsers installed with Flatpak can fail to find it ([#1028](https://github.com/fairscope/PlanktoScope/issues/1028)). Use the address with numbers.

### I plugged a cable, but the screen still shows `http://192.168.4.1`

The PlanktoScope did not get an address from your router or your computer.

- Check both ends of the Ethernet cable, and wait a few seconds.
- With a cable to your computer, check that connection sharing is on, as described in [Cable to your computer](../operation/connect.md#cable-to-your-computer). On macOS, changing the checkboxes can turn Internet Sharing off.

### On macOS, the browser cannot open the address shown on the screen

Give your browser the **Local Network** permission: see [macOS](../operation/connect.md#macos).

### No internet on my computer while it is cabled to the PlanktoScope

If your computer is connected to the PlanktoScope by cable and to the internet by Wi-Fi, it may send its internet traffic to the cable. Either share your computer's connection with the PlanktoScope, as described in [Cable to your computer](../operation/connect.md#cable-to-your-computer), or tell your computer to use the cable only for the devices on it.

For example, on Fedora and Ubuntu, the setting is called "Use this connection only for resources on its network", in the IPv4 and IPv6 tabs of the Ethernet adapter options.

## Power and dashboard

### My PlanktoScope v3.0 does not start after a shutdown

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Red light: plugged in, but off](images/button-red.webp)
**Red**: plugged in, but off. Press the power button at the back.
</div>
<div markdown>
![Green light: on](images/button-green.webp)
**Green**: it is on. Wait two minutes for its Wi-Fi.
</div>
</div>

After each shutdown, it stays off until you press the power button again, even if the power supply stays plugged in.

### The dashboard does not respond, or the preview stays black

1. On the **Preview** page, set **Light** to **On**.
2. Look at the light itself: it must shine into the lens. A light that is off, or that does not reach the lens, gives a black image.
3. Reload the page in your web browser.
4. Restart the PlanktoScope: open the menu with the name of your PlanktoScope (top right) and choose **Reboot**. Wait two minutes and open the dashboard again.
5. If the problem comes back, [ask for help](#ask-for-help).

### The preview keeps loading

A circle turns in place of the image when your browser does not receive it.

1. Reload the page in your web browser.
2. Join the [Wi-Fi of the PlanktoScope](../operation/connect.md#wi-fi-of-the-planktoscope) and open [http://192.168.4.1](http://192.168.4.1). The live image comes through a port of its own (8889), which another network can block.
3. Restart the PlanktoScope: menu with its name, then **Reboot**.
4. If the circle comes back, [ask for help](#ask-for-help), with [the logs](#get-the-logs).

### On an iPad or an iPhone, the preview freezes

The first image shows, then nothing moves ([#900](https://github.com/fairscope/PlanktoScope/issues/900)).

- Scroll the page a little, and the image starts again.
- Or open [http://192.168.4.1/preview](http://192.168.4.1/preview), the live image outside the dashboard.

### The light and the bubbler do not come on

The pump and the focus work, but neither the light nor the bubbler does. This was reported after a restart ([#1155](https://github.com/fairscope/PlanktoScope/issues/1155)).

1. Restart the PlanktoScope: menu with its name, then **Reboot**.
2. If they are still off, open [http://192.168.4.1/admin/cockpit/system/terminal](http://192.168.4.1/admin/cockpit/system/terminal) and log in with the [system login](../reference/software/architecture.md#log-in-to-the-system).
3. Type these lines:

    ```sh
    sudo modprobe i2c-dev
    sudo systemctl restart planktoscope-org.controller.light
    sudo systemctl restart planktoscope-org.controller.bubbler
    ```

4. On **Preview**, set **Light** to **On**.

This lasts until the next restart. If the problem comes back, [ask for help](#ask-for-help).

### The dashboard shows "Welcome to the PlanktoScope GUI" and asks for a region

This is the first-start page. Choose your **Region** and **Timezone**, then click **Save Configuration**: see [Answer the first-start questions](../setup/software/standard-install.md#answer-the-first-start-questions).

## Acquisition and segmentation

### The acquisition does not start

Read the message on the Acquisition page:

| Message | Cause | What to do |
| --- | --- | --- |
| `Configuration update error: Chosen id are already in use!` | The **Acquisition ID** is already used for this sample and this sampling date | The page proposes another one. Keep it or type your own, then press **Start** again |
| `Error: missing camera` | The PlanktoScope does not find its camera | Restart it. If the message comes back, [ask for help](#ask-for-help) |

### The images are too dark, too bright or coloured

![An image that is dark and yellow](images/coloured.webp){ width="320" }

Run the camera calibration: on **Preview**, press **Calibrate**, then **Start calibration**, with sample or clean water in the flow cell. See [Camera calibration](../operation/calibration.md#camera-calibration).

### The objects are blurry

Focus again on **Preview** with **Near** and **Far**, using smaller moves as you get closer. Check that the flow cell sits properly in its holder.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The whole image is blurry](images/images.webp)
**Blurry everywhere**: focus again.
</div>
<div markdown>
![The left is sharp, the right is blurry](images/tilted.webp)
**Sharp on one side only**: the flow cell is tilted.
</div>
</div>

If one side of the image is sharp and the other is blurry, the flow cell is tilted, and you have to seat it again.
If the objects are sharp at two different focus positions, you are looking at the two walls of the flow cell. The organisms are between them, so set the focus halfway.

### The sizes in my data look wrong

Check the magnification setting of the Acquisition page against the lenses and the flow cell that are mounted, as explained in [Check the magnification twice](../operation/first-acquisition.md#magnification). A wrong setting scales every size, and the acquisition must be taken again.

### The segmentation finds few objects, or none

- Check the **Minimal area-equivalent diameter (µm)** you gave when you pressed **Segment**: objects smaller than it are left out.
- Check the images with the folder icon of the Segmentation page. If they are dark or out of focus, calibrate, focus and take a new acquisition.
- To segment again with another diameter, press the bin icon of the acquisition on **Validation** (**Delete segmentation**), then **Segment** on the Segmentation page.

### The segmentation does not move

The segmentation runs on the PlanktoScope, so the page does not need to stay open.

1. Open the Segmentation page and wait a few minutes. The number of the image goes up when it works.
2. If the PlanktoScope restarted or lost its power during a segmentation, the page can show it as running when nothing runs. Click **Open segmentation queue**, then **Stop current**: the next acquisition of the queue, if any, starts.
3. Press **Segment** again on the acquisition you stopped. It starts again from its first image.

A pause of several hours, with no known cause, is followed in [#1008](https://github.com/fairscope/PlanktoScope/issues/1008). If you see one, [ask for help](#ask-for-help), with [the logs](#get-the-logs) taken before you restart.

### The segmentation ends with an error

The Segmentation page shows `An exception was raised during the segmentation:`, then the cause. The raw images stay on the PlanktoScope, and the next acquisition of the queue starts.

| The message says | Cause | What to do |
| --- | --- | --- |
| `No such file or directory`, with a path that ends in `.zip` | There is a `/` in the project, the **Sample ID** or the **Acquisition ID** ([#422](https://github.com/fairscope/PlanktoScope/issues/422)) | Leave `/` out of the next ones. For this acquisition, [ask for help](#ask-for-help) |
| Anything else | | [Ask for help](#ask-for-help), with the whole message |

### "Segment" is back after a segmentation

Reload the page, because the list is only read when the page opens ([#1063](https://github.com/fairscope/PlanktoScope/issues/1063)).

- The button reads **Done**: the segmentation finished.
- The button still reads **Segment**: the segmentation did not finish. It was stopped, or [it ended with an error](#the-segmentation-ends-with-an-error). If the message is gone, press **Segment** again when the queue is empty, and watch the page.

### A quality panel is red

See [Check the quality](../operation/quality-control.md#what-to-do-when-a-panel-warns).

With v2026.0.1, panel 5, **Object Focus Quality**, is likely to say "Out of Focus" even when the objects are sharp, because the panel and the segmentation do not use the same scale ([#1204](https://github.com/fairscope/PlanktoScope/issues/1204)). Judge the focus on the images of the **Gallery**.

## Data

### The storage is full

The **Storage** card of the home page turns red above 90%. [Copy your data](../operation/your-data.md#copy-your-data-to-your-computer) to your computer, then delete what you no longer need, as described in [Free space](../operation/your-data.md#free-space). A deletion cannot be undone.

### I made a mistake in the metadata

What to do depends on where the acquisition is now. Open the case that fits.

??? question "The acquisition is on the PlanktoScope, not yet in EcoTaxa"

    The values are in the `metadata.json` file of the acquisition, in `img/` (see [Where the data are](../operation/your-data.md#where-the-data-are)).

    1. Copy `metadata.json` to your computer with an [SFTP program](../operation/your-data.md#copy-your-data-to-your-computer), and keep a copy of it as it was.
    2. Correct the value in a plain text editor, and change nothing else.
       Keep the kind of each value: a number stays a number without quotes, a text stays between quotes.
       The EcoTaxa file gets its column types from it.
    3. Check that the file is still valid JSON: the same braces, quotes and commas as before.
       If it is not, the acquisition disappears from the list of the Segmentation page: put your copy back and it returns.
    4. Put the file back at the same place with the SFTP program.
    5. If the acquisition is already segmented, press **Delete segmentation** on **Validation**.
       This erases its objects and its EcoTaxa zip for good: the next step makes them again.
    6. Press **Segment** on the Segmentation page, with the same minimal diameter as before if you segment again: the EcoTaxa file takes the corrected value.

    Do not change the sample id, the acquisition id or the date this way, because they are also the names of the folders.
    Afterwards, `integrity.check` no longer matches `metadata.json`.

??? question "You have the zip, not yet in EcoTaxa"

    Work on a copy.
    Correct the column in every line of the `.tsv` file, keep its two header lines, and zip the files again with no folder inside.
    In a spreadsheet, set the `object_date` and `object_time` columns to text first.
    Otherwise a date such as `2026-06-12` can be rewritten in another format, and a time such as `0930` becomes `930`.

??? question "The acquisition is already in EcoTaxa"

    Use **Batch edit metadata** in EcoTaxa.
    It cannot be undone, and it cannot change the sample id or the acquisition id.

The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) details the three cases (step 17).

### My data hold values that I did not type

| In your data | Where it comes from | What to do |
| --- | --- | --- |
| The project is `TEST_DEBUG` | The sampling gear is **Demo / Test**: it replaces the name of your project, in the names of the folders too ([#1060](https://github.com/fairscope/PlanktoScope/issues/1060)) | Choose another gear on **Metadata** before a real acquisition |
| The position is 90° S, 0° | No position was typed: this is the starting value, whatever the gear | Type it under **Starting point** on **Metadata**, and check it before you leave the page |

To correct a position that is already saved, see [I made a mistake in the metadata](#i-made-a-mistake-in-the-metadata).

### I cannot find the EcoTaxa file of an acquisition

The download icon of the Validation page only appears once the acquisition is segmented. All the EcoTaxa files are also in the `export/ecotaxa/` folder of the [file browser](../operation/your-data.md#copy-your-data-to-your-computer).

## Update

### "Update available" shows "unknown" or "no"

- **unknown** means that the PlanktoScope has not checked yet. Click **Check for update**.
- **no** means that it found nothing newer, or that it could not reach the internet. Check that the PlanktoScope has internet through a cable, or [update without internet](../operation/software-upgrades.md#without-internet).

### The Install button cannot be clicked

**Install** is available when **Operation** is `idle` and a version has been found online or uploaded. Wait for the upload to reach 100%.

### The installation stops with an error

**Last Error** gives the reason. Download the update file again, check its size against the one given on the release page, and upload it again. The PlanktoScope keeps running the version it had.

### On a v2.1, the 2026 software gives errors or wrong colours

The 2026 software does not support the v2.1 ([#1051](https://github.com/fairscope/PlanktoScope/issues/1051)). Go back to v2025.0.0:

1. Copy your data to your computer: writing the card erases it.
2. Download the [image for the v2.1](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz).
3. [Write it to the card](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-sd-card).

For another model, see [Which software for which PlanktoScope](../setup/index.md#which-software-for-which-planktoscope).

## Ask for help

| Your need | Where |
| --- | --- |
| Your PlanktoScope comes from FairScope | A ticket to [Technical support](https://www.fairscope.com/customer-service) |
| Ask other users | The [forum](https://www.fairscope.com/forum/1), or the [PlanktoScope Slack](https://www.fairscope.com/slack) to chat |
| Report a bug of the software | [GitHub issues](https://github.com/fairscope/PlanktoScope/issues) |

In your message, say:

- which PlanktoScope you have (v3.0, v2.6, other), and its machine name;
- the software version, from the **Software Version** card of the home page;
- what you did, what you expected, and what happened instead, with a screenshot if you can;
- for a problem of the software v2026.0, [the logs](#get-the-logs).

### Get the logs

Do it before you restart the PlanktoScope, because these logs go back only to the last start.

1. Open [http://192.168.4.1/admin/cockpit/system/terminal](http://192.168.4.1/admin/cockpit/system/terminal) and log in with the [system login](../reference/software/architecture.md#log-in-to-the-system).
2. Type this line. It writes the logs since the last start to a file:

    ```sh
    journalctl -b > /home/pi/data/logs.txt
    ```

3. Open the [file browser](http://192.168.4.1/ps/data/browse/) and download `logs.txt`.

The file can hold names and addresses of your network, so send it to the person who helps you rather than post it in public. To only read the logs, open [http://192.168.4.1/admin/cockpit/system/logs](http://192.168.4.1/admin/cockpit/system/logs).
