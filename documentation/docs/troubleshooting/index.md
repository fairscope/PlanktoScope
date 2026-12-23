# Troubleshooting

Find your problem below. If it is not listed, or the steps do not help, [ask for help](#ask-for-help).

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

- Wait two minutes after the PlanktoScope starts: its Wi-Fi does not appear at once.
- Come closer. The Wi-Fi uses the 5 GHz band, which has a shorter range than 2.4 GHz.
- Check that your device has 5 GHz Wi-Fi. A device that only has 2.4 GHz does not see this network: connect by cable instead, as described in [Connect to your PlanktoScope](../operation/connect.md).
- Look for the right name. The network is named `PlanktoScope {machine-name}` with the 2026 software, and `pkscope-{machine-name}` with v2025.0.0.

### I am on the Wi-Fi, but the dashboard does not open

- Type the full address, with `http://` and not `https://`: `http://192.168.4.1`.
- If your phone or computer warns that this Wi-Fi has no internet, choose to stay connected. A phone may otherwise go back to its mobile data.
- A name such as `http://planktoscope-{machine-name}.local` does not work on every phone or network: use the address with numbers.

### I plugged a cable, but the screen still shows `http://192.168.4.1`

The PlanktoScope did not get an address from your router or your computer.

- Check both ends of the Ethernet cable, and wait a few seconds.
- With a cable to your computer, check that connection sharing is on: see [Cable to your computer](../operation/connect.md#cable-to-your-computer). On macOS, changing the checkboxes can turn Internet Sharing off.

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

1. Check that the light is on, on the **Preview** page.
2. Reload the page in your web browser.
3. Restart the PlanktoScope: open the menu with the name of your PlanktoScope (top right) and choose **Reboot**. Wait two minutes and open the dashboard again.
4. If the problem comes back, [ask for help](#ask-for-help).

### The dashboard shows "Welcome to the PlanktoScope GUI" and asks for a region

This is the first-start page. Choose your **Region** and **Timezone**, then click **Save Configuration**: see [Answer the first-start questions](../setup/software/standard-install.md#answer-the-first-start-questions).

## Acquisition and segmentation

### The acquisition does not start

The **Acquisition ID** is probably already used for this sample and this sampling date. Type a new one on the Acquisition page and press **Start** again.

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

If one side of the image is sharp and the other is blurry, the flow cell is tilted: seat it again.
If the objects are sharp at two different focus positions, you are looking at the two walls of the flow cell: set the focus halfway between them.

### The sizes in my data look wrong

Check the magnification setting of the Acquisition page against the lenses and the flow cell that are mounted: see [Check the magnification twice](../operation/first-acquisition.md#magnification). A wrong setting scales every size, and the acquisition must be taken again.

### The segmentation finds few objects, or none

- Check the **Minimal area-equivalent diameter (µm)** you gave when you pressed **Segment**: objects smaller than it are left out.
- Check the images with the folder icon of the Segmentation page. If they are dark or out of focus, calibrate, focus and take a new acquisition.
- To segment again with another diameter, press the bin icon of the acquisition on **Validation** (**Delete segmentation**), then **Segment** on the Segmentation page.

### A quality panel is red

See [Check the quality](../operation/quality-control.md#what-to-do-when-a-panel-warns).

## Data

### The storage is full

The **Storage** card of the home page turns red above 90%. [Copy your data](../operation/your-data.md#copy-your-data-to-your-computer) to your computer, then delete what you no longer need: see [Free space](../operation/your-data.md#free-space). A deletion cannot be undone.

### I made a mistake in the metadata

Open the case that fits.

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

    Do not change the sample id, the acquisition id or the date this way: they are also the names of the folders.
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

### I cannot find the EcoTaxa file of an acquisition

The download icon of the Validation page only appears once the acquisition is segmented. All the EcoTaxa files are also in the `export/ecotaxa/` folder of the [file browser](../operation/your-data.md#copy-your-data-to-your-computer).

## Update

### "Update available" shows "unknown" or "no"

- **unknown** means that the PlanktoScope has not checked yet: click **Check for update**.
- **no** means that it found nothing newer, or that it could not reach the internet. Check that the PlanktoScope has internet through a cable, or [update without internet](../operation/software-upgrades.md#without-internet).

### The Install button cannot be clicked

**Install** is available when **Operation** is `idle` and a version has been found online or uploaded. Wait for the upload to reach 100%.

### The installation stops with an error

**Last Error** gives the reason. Download the update file again, check its size against the one given on the release page, and upload it again. The PlanktoScope keeps running the version it had.

## Ask for help

| Your need | Where |
| --- | --- |
| Your PlanktoScope comes from FairScope | A ticket to [Technical support](https://www.fairscope.com/customer-service) |
| Ask other users | [PlanktoScope Slack](https://www.fairscope.com/slack), in the `#3-start-testing` channel, or the [forum](https://www.fairscope.com/forum/planktoscope-q-a-1) |
| Report a bug of the software | [GitHub issues](https://github.com/fairscope/PlanktoScope/issues) |

Say:

- which PlanktoScope you have (v3.0, v2.6, other), and its machine name;
- the software version, from the **Software Version** card of the home page;
- what you did, what you expected, and what happened instead, with a screenshot if you can;
- for a problem of the software v2026.0, what the logs say at that time. Open [http://192.168.4.1/admin/cockpit/system/logs](http://192.168.4.1/admin/cockpit/system/logs) and log in with the [system login](../reference/software/architecture.md#log-in-to-the-system).
