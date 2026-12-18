# Troubleshooting

Find your problem below. If it is not listed, or the steps do not help, [ask for help](#ask-for-help).

!!! tip "In short"

    1. Reload the page in your web browser.
    2. Restart the PlanktoScope: menu with its name (top right), then **Reboot**. Wait two minutes.
    3. Still stuck? [Ask for help](#ask-for-help) with your model, your software version and a screenshot.

| Where is the problem? | Go to |
| --- | --- |
| I cannot reach the PlanktoScope | [Connection](#connection) |
| It does not start, or the dashboard does not react | [Power and dashboard](#power-and-dashboard) |
| The images or the results look wrong | [Acquisition and segmentation](#acquisition-and-segmentation) |
| Storage, download, EcoTaxa | [Data](#data) |
| The update does not work | [Update](#update) |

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

After each shutdown, it stays off until you press the power button at the back again, even if the power supply stays plugged in.

### The dashboard does not respond, or the preview stays black

1. Reload the page in your web browser.
2. Restart the PlanktoScope: open the menu with the name of your PlanktoScope (top right) and choose **Reboot**. Wait two minutes and open the dashboard again.
3. If the problem comes back, [ask for help](#ask-for-help).

### The dashboard shows "Welcome to the PlanktoScope GUI" and asks for a region

This is the first-start page. Choose your **Region** and **Timezone**, then click **Save Configuration**: see [Answer the first-start questions](../setup/software/standard-install.md#answer-the-first-start-questions).

## Acquisition and segmentation

### The acquisition does not start

The **Acquisition ID** is probably already used for this sample and this sampling date. Type a new one on the Acquisition page and press **Start** again.

### The images are too dark, too bright or coloured

Run the camera calibration: on **Preview**, press **Calibrate**, then **Start calibration**, with sample or clean water in the flow cell. See [Camera calibration](../operation/calibration.md#camera-calibration).

### The objects are blurry

Focus again on **Preview** with **Near** and **Far**, using smaller moves as you get closer. Check that the flow cell sits properly in its holder.

### The sizes in my data look wrong

Check the magnification setting of the Acquisition page against the lenses and the flow cell that are mounted: see [Choose the magnification](../operation/first-acquisition.md#choose-the-magnification-of-the-parts-you-mounted). A wrong setting scales every size, and the acquisition must be taken again.

### The segmentation finds few objects, or none

- Check the **Minimal area-equivalent diameter (µm)** you gave when you pressed **Segment**: objects smaller than it are left out.
- Check the images with the folder icon of the Segmentation page. If they are dark or out of focus, calibrate, focus and take a new acquisition.
- To segment again with another diameter, press the bin icon of the acquisition on **Validation** (**Delete segmentation**), then **Segment** on the Segmentation page.

### A quality panel is red

See [Check the quality](../operation/quality-control.md#what-to-do-when-a-panel-warns).

## Data

### The storage is full

The **Storage** card of the home page turns red above 90%. [Copy your data](../operation/your-data.md#copy-your-data-to-your-computer) to your computer, then delete what you no longer need: see [Free space](../operation/your-data.md#free-space). A deletion cannot be undone.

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

Ask on the [PlanktoScope Slack](https://www.planktoscope.org/join), in the `#3-start-testing` channel, or in the [Help/Support forum](https://github.com/fairscope/PlanktoScope/discussions/categories/help-support) on GitHub. Say:

- which PlanktoScope you have (v3.0, v2.6, other);
- the software version, from the **Software Version** card of the home page;
- what you did, what you expected, and what happened instead, with a screenshot if you can.
