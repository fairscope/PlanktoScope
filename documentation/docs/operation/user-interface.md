# The dashboard, page by page

The light, the pump and the focus of a PlanktoScope have no knob to turn. You drive them from the dashboard, a web page that you open on your computer, your tablet or your phone ([Connect to your PlanktoScope](connect.md)). Here is the dashboard of the 2026 software, button by button and field by field. For the steps of an acquisition in order, see [Your first acquisition](first-acquisition.md).

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px;font-size:15px;line-height:1.4;margin:0 0 16px" markdown>
<div markdown>
![Sharp organisms](images/first-acquisition/step-preview.webp)
**[Preview](#preview)**<br/>Light, pump, focus
</div>
<div markdown>
![The sampling gears](images/first-acquisition/step-metadata.webp)
**[Metadata](#metadata)**<br/>Describe the sample
</div>
<div markdown>
![A stack of images](images/first-acquisition/step-acquisition.webp)
**[Acquisition](#acquisition)**<br/>Take the images
</div>
<div markdown>
![Boxes around the objects](images/first-acquisition/step-segmentation.webp)
**[Segmentation](#segmentation)**<br/>Find the objects
</div>
<div markdown>
![Objects cut out of the image](images/first-acquisition/step-validation.webp)
**[Validation](#validation)**<br/>Quality, export
</div>
</div>

To update, reboot or shut down, open [the menu](#menu) with the name of your PlanktoScope, at the top right.

## The bar at the top

| Element | What it does |
| --- | --- |
| **PlanktoScope** logo | Back to the home page. The label next to it is the model of your PlanktoScope, for example `v3.0`. |
| Clock | The date and time of your browser, in UTC. |
| Button with the name of your PlanktoScope | Opens the menu. |

## The bar of the five steps

![The bar of the five steps, with Segmentation selected](images/dashboard/steps-bar.webp)

**Preview**, **Metadata**, **Acquisition**, **Segmentation** and **Validation** are the five steps of an acquisition, in order.
This second bar sits under the bar at the top, on these five pages only.
The Home, Setup and Calibration pages do not have it, and you leave them with the menu.

## Menu

![The menu of the dashboard](images/dashboard/menu.webp){ width="260" }

| Item | What it does |
| --- | --- |
| **Home** | Back to the home page. |
| **Preview** to **Validation** | The five steps of an acquisition. |
| **Update your PlanktoScope** | Opens the **Software update** page. See [Update or reset the software](software-upgrades.md). The red dot on its icon is always there: it does not mean that an update is waiting. |
| **Learn the basics** | Opens the [PlanktoScope protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) on protocols.io, in a new tab. It needs internet. The link goes to the French address of the site (`/fr/`); the protocol itself is in English. |
| **Reboot** | Restarts the PlanktoScope. |
| **Shutdown** | Shuts the PlanktoScope down. Always do this before you unplug it. |

## Home

![The home page of the dashboard, with its elements numbered from 1 to 7](images/dashboard/home-numbered.webp)

| Element | What it shows or does |
| --- | --- |
| 1. **Launch the Preview** | Opens **Preview**. |
| 2. **Validate your data** | Opens **Validation**. |
| 3. **Learn the Basics** | Opens the protocol on protocols.io. |
| 4. **Software Version** | The version of the PlanktoScope OS that is running. |
| 5. **Images Acquired** | The number of raw images stored on the PlanktoScope. |
| 6. **Objects Segmented** | The number of object images stored on the PlanktoScope. |
| 7. **Storage** | How full the storage is. It turns orange above 70% and red above 90%. To free space, see [Free space](your-data.md#free-space). |

## Setup

The dashboard shows this page once, the first time you open it. It asks for the **Region** (Wi-Fi frequencies) and the **Timezone**, then waits for **Save Configuration**. See [Answer the first-start questions](../setup/software/standard-install.md#answer-the-first-start-questions).

## Preview

This page shows the live image of the camera, and the controls to drive the instrument by hand. Guide: [Preview](first-acquisition.md#preview).

![The Preview page with the light on: the live image on the left, the controls on the right](images/dashboard/preview.webp)

| Block | Controls |
| --- | --- |
| **Light** | **Off**, **On**. |
| **Focus** | **Distance** of one move, in µm, from 25 to 10 000. **Near** and **Far** move the stage; **Stop** stops it. |
| **Pump** | **Flowrate** in ml/min, **Volume** in ml. **Forward** and **Backward** start the pump; **Stop** stops it. |
| **Bubbler** | **Off**, **25%**, **50%**, **75%**, **100%**. PlanktoScope v3.0 only. |
| **Calibration** | **Calibrate** opens the **Camera Calibration** window. See [Camera calibration](calibration.md#camera-calibration). |

The button at the bottom right of the live image shows it in full screen. To show your sample to a class or a group, plug a computer into a TV or a projector, open **Preview** on that computer and press this button.

## Metadata

This page keeps what you know about the sample, and saves every change at once. Guide: [Metadata](first-acquisition.md#metadata).

![The Metadata page, with the Horizontal Net gear selected](images/dashboard/metadata.webp)

| Block | Fields |
| --- | --- |
| **Sample Information** | **Name of the project**, **Sample ID**, **Operator name**, **Sampling Gear** (Horizontal Net, Vertical Net, Niskin bottle, Lab culture, Demo / Test). |
| **Starting point** | **Date (UTC)**, **Time (UTC)**, latitude and longitude as decimal degrees or as degrees, minutes and seconds, and a map. |
| **Ending point** | The same, for the end of a horizontal tow. |
| **Net Specificity** | **Mouth Opening Diameter** (cm), **Length of the Net** (cm), **Net Mesh Size** (µm). |
| **Sample information** | **Filtered volume** (L), **Collected Volume** (mL), **Concentration Factor**, **Min depth** and **Max depth of the Sample** (m), **Sieve Mesh Size** (µm), **Sample Comment**. |

The sampling gear decides which blocks and fields can be filled in, as shown in the [table of the guide](first-acquisition.md#metadata).

## Acquisition

This page shows the live image again, with the settings that take the images. Guide: [Acquisition](first-acquisition.md#acquisition).

![The Acquisition page before the start: the live image, the banner and the settings](images/dashboard/acquisition.webp)

**Stop** is the button in blue as long as no acquisition runs.

| Element | What it does |
| --- | --- |
| Banner | Recalls the project, sample, operator and gear from Metadata. |
| **Acquisition ID** | Identifies the acquisition within its sample. The dashboard adds 1 to it after each acquisition. |
| **Acquisition comment** | Free text, written in the data. |
| **High Mag (100µm)**, **Medium Mag (300µm)**, **Low Mag (500µm)** | The magnification setting: the lenses and the flow cell that are mounted. It sets the pixel size. |
| **Number of Images** | How many images to take. |
| **Advanced Parameters** | **Flowcell Thickness**, **Flowrate between images**, **Stabilization Delay**, **Volume between images**, and the computed **Volume Imaged** and **Total Volume Pumped**. See [Advanced Parameters](first-acquisition.md#advanced-parameters). |
| **Start**, **Stop** | Start and end the acquisition. |
| **Pause Acquisition**, **Resume Acquisition** | Hold and restart it. |

## Segmentation

This page lists the acquisitions stored on the PlanktoScope. Guide: [Segmentation](first-acquisition.md#segmentation).

![The Segmentation page, with one acquisition done and one to segment](images/dashboard/segmentation.webp)

| Element | What it does |
| --- | --- |
| **Informations** | What the segmenter is doing: the **Progress** bar and the name of the image being segmented, a message, or an error. |
| Folder icon | Opens the raw images of the acquisition in a new tab. |
| **Segment** | Opens a window with the **Minimal area-equivalent diameter (µm)**, then starts the segmentation, or adds it to the queue. The button then reads **Queued**, and **Done** at the end. |
| **Open segmentation queue** | Shows the acquisition being segmented and those waiting, with **Stop current** and **Stop queue**. |
| Bin icon (**Delete acquisition**) | Erases the raw images of the acquisition, after **Delete permanently**. |

## Validation

This page lists the acquisitions once they are segmented. Guides: [Validation](first-acquisition.md#validation) and [Check the quality](quality-control.md).

![The Validation page, with one segmented acquisition](images/dashboard/validation.webp)

| Element | What it does |
| --- | --- |
| Folder icon | Opens the object images of the acquisition in a new tab. |
| **Open** | Shows the metadata, the nine **Quality Control** panels and the **Gallery** of the acquisition. |
| Download icon (**Download .zip**) | Downloads the EcoTaxa file of the acquisition. |
| Bin icon (**Delete segmentation**) | Erases the objects, the working images and the EcoTaxa file of the acquisition, after **Confirm Reset**. The raw images stay. |

## Calibration

At the top, under **Calibration steps**, are the live image and a **START SEQUENCE** button, which runs three steps: **Initialization**, **Desaturation** and **Exposure**.
The **LED** label reads **ON** only while the sequence runs, even if the light is already on.
Below are four tools to use by hand: **White Balance**, **Lightness**, **Pixel Size** and **Pump Calibration**.
The page is not in the menu. To open it, add `/ps/node-red-v2/dashboard/calibration` to the address of your PlanktoScope. See [The Calibration page](calibration.md#the-calibration-page).

![The Calibration page: 1 the START SEQUENCE button, 2 White Balance, 3 Lightness, 4 Pixel Size, 5 Pump Calibration](images/calibrate/page.webp)

## Pages outside the dashboard

These pages are on the same address as the dashboard. Replace `192.168.4.1` by the address you use.

| Page | Address | What it is for |
| --- | --- | --- |
| Software update | `http://192.168.4.1/update` | Install a new version. See [Update or reset the software](software-upgrades.md). |
| File browser | `http://192.168.4.1/ps/data/browse/` | Browse and download everything under the data folder. See [Get your data out](your-data.md). |
| Bookmarks | `http://192.168.4.1/bookmarks` | Links to the tools for developers. See [How the software is organised](../reference/software/architecture.md#web-addresses). |
