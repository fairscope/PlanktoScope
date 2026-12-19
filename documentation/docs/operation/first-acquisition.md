# Your first acquisition

!!! tip "In short"

    1. **Preview**: light **On**, pump the sample in with **Forward**, focus with **Near** and **Far**, then **Calibrate**.
    2. **Metadata**: describe the sample.
    3. **Acquisition**: choose the magnification of the parts you mounted, set the **Number of Images**, press **Start**.
    4. **Segmentation**: press **Segment** on your acquisition.
    5. **Validation**: press **Open**, check the quality panels, then **Download .zip** for EcoTaxa.

    Afterwards, rinse the fluidic path with distilled water and shut down from the menu.

This page takes you from a water sample to images, objects and an EcoTaxa file, with the dashboard of the 2026 software. It assumes your PlanktoScope is switched on and that you have opened its dashboard (see [Connect to your PlanktoScope](connect.md)).

Each step has its page. On these five pages, a bar under the top bar has one button per step, in this order: **Preview**, **Metadata**, **Acquisition**, **Segmentation** and **Validation**.

```mermaid
flowchart LR
    P["Preview<br/>light, focus"] --> M["Metadata<br/>describe the sample"]
    M --> A["Acquisition<br/>take the images"]
    A --> S["Segmentation<br/>find the objects"]
    S --> V["Validation<br/>check, export"]
```

## 1. Prepare the sample and the fluidic path

1. Sieve your sample with the sieve of the optic line you use, so that no object is larger than the flow cell can take (see [Collect a sample](sample-collection.md#before-the-acquisition)).
2. Check that the flow cell and the flow cell holder of the same optic line are mounted, and that the tubing goes from the sample, through the flow cell, to the pump and a waste container. The instruction manual of your PlanktoScope shows how.
3. Mix the sample gently, then put the inlet tube in the sample.

Keep the sample mixed until the end of the acquisition, with the bubbler or by stirring by hand.
Organisms that settle are counted wrong, and they clog the tubing.

## 2. Preview: light, sample, focus, calibration

Open **Preview**. It shows the live image of the camera, with the current magnification setting under it.

1. **Light**: press **On**.
2. **Pump**: set the **Flowrate** and the **Volume**, then press **Forward** until the sample fills the flow cell. **Stop** stops the pump; **Backward** pumps the other way.
   If the sample waited in the tubing, pump about 1 mL at a high flow rate first, to flush what has settled.
3. **Focus**: set the **Distance** of one move, in µm, then press **Near** or **Far** until the objects in the flow cell are sharp. Start with large moves, then smaller ones. **Stop** stops the move.
   The flow cell has two walls. Droplets, dust and bubbles stuck on a wall are sharp at the near wall or at the far wall: the right focus is halfway between the two.
   If one side of the image is sharp and the other is blurry, the flow cell is tilted: seat it again in its holder.
4. **Calibration**: press **Calibrate**, then **Start calibration** in the **Camera Calibration** window. The PlanktoScope adjusts the colour balance of the camera, then the intensity of the light. Do it with sample or clean water in the flow cell, not air. See [Calibrate](calibration.md#camera-calibration).

On a PlanktoScope v3.0, **Bubbler** blows air into the sample container to keep the organisms in suspension. Choose **25%**, **50%**, **75%** or **100%**, or **Off**.
Use the lowest setting that keeps the sample mixed, and keep the air away from the inlet tube: a bubble in the flow cell spoils the images.

Before you go on, look at the image:

- the background is even, with no dark edge. If not, seat the flow cell again;
- there are a few tens of objects, and they do not touch. If they touch or overlap, [dilute the sample](sample-collection.md#before-the-acquisition).

## 3. Metadata: describe your sample

Open **Metadata**. What you enter here is written into every file of the acquisition and into the EcoTaxa export, so take the time to fill it in. The page saves each change by itself; there is no save button.

![The top of the Metadata page: the bar of the five steps, the sample fields and the sampling gears](images/dashboard/metadata-sample.png)

1. Fill in **Name of the project**, **Sample ID** and **Operator name**.
   Choose a Sample ID that tells this sample from every other one: the station, the date for a time series, a number for a replicate. Do not use `/`.
2. Choose the **Sampling Gear**. It decides which fields follow:

    | Sampling gear | Ending point | Net specificity | Filtered volume | Depth, sieve, collected volume, concentration factor |
    | --- | --- | --- | --- | --- |
    | Horizontal Net | Yes | Yes | Yes | Yes |
    | Vertical Net | No | Yes | Yes | Yes |
    | Niskin bottle | No | No | No | Yes |
    | Lab culture | No | No | No | No |
    | Demo / Test | No | No | No | No |

3. Under **Starting point**, give the **Date (UTC)** and the **Time (UTC)** of the sampling, then its latitude and longitude, as decimal degrees or as degrees, minutes and seconds. The marker on the map follows. For a horizontal net, do the same under **Ending point**.
4. For a net, give the **Mouth Opening Diameter** and the **Length of the Net** in cm, and the **Net Mesh Size** in µm.
5. Give the volumes. They turn object counts into concentrations later:
    - **Filtered volume**, in L: the water that went through the net;
    - **Collected Volume**, in mL: the concentrated sample you brought back;
    - **Concentration Factor**: how many times you concentrated the sample after that.
6. Give the **Min depth** and **Max depth of the Sample** in m, the **Sieve Mesh Size** in µm, and a **Sample Comment** if you wish.

The small **i** next to each field explains it.

The page keeps what you entered for the previous sample: check every field for each new sample.

## 4. Acquisition: take the images

Open **Acquisition**. The banner at the top recalls the project, the sample, the operator and the gear you entered on Metadata: check them.

### Choose the magnification of the parts you mounted

The magnification setting tells the software which lenses and flow cell are in the instrument. It sets the size of a pixel, and through it every size in your data.

| Setting | Optic line | Tube lens | Objective lens | Flow cell | Pixel size |
| --- | --- | --- | --- | --- | --- |
| **High Mag (100µm)** | 100 | 35 mm | 12 mm | 100 µm | 0.53 µm |
| **Medium Mag (300µm)** | 300 | 25 mm | 12 mm | 300 µm | 0.75 µm |
| **Low Mag (500µm)** | 500 | 25 mm | 21.8 mm | 500 µm | 1.34 µm |

When you press another setting, a **Hardware Setup** window shows what it will change. Press **Confirm & Update**. The camera calibration window then opens: run it, since the light changes with the lenses.

!!! warning

    Choose the setting of the parts that are really mounted. A wrong setting scales every size in your data: lengths can be wrong by up to about 2.5 times, areas and volumes by much more. Nothing in the images tells you afterwards.

### Run the acquisition

1. Check the **Acquisition ID**. It must be new for this sample and this sampling date. The dashboard adds 1 to it after each acquisition, for example `001`, then `002`.
2. Add an **Acquisition comment** if you wish.
3. Set the **Number of Images**. The 10 images set by default are enough for a test only.
   For counts you can trust, the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) aims at 1,000 to 2,000 objects or more in an acquisition: divide this number by the number of objects in one image. With 30 objects in an image, the number that the [quality check](quality-control.md) counts as good, that is about 35 to 70 images.
   Check in **Advanced Parameters** that the **Total Volume Pumped** is less than the sample you have, or the pump will draw air.
4. Press **Start**. Between two images, the pump moves the sample so that each image shows new water.
5. **Pause Acquisition** and **Resume Acquisition** hold and restart it. **Stop** ends it and keeps the images already taken.

Before a long acquisition, take one of 3 images and open them with the folder icon of the **Segmentation** page, to check the focus on real images.
Stay near the PlanktoScope while it runs, to see an air bubble or an object stuck in the flow cell.

### Advanced parameters

**Advanced Parameters** shows how the images are taken. Each magnification setting fills them in; change them only if you know why.

| Parameter | High Mag | Medium Mag | Low Mag | What it is |
| --- | --- | --- | --- | --- |
| **Flowcell Thickness** | 100 µm | 300 µm | 500 µm | The depth of water in an image |
| **Volume between images** | 3 µL | 6 µL | 15 µL | The volume pumped between two images |
| **Flowrate between images** | 1 mL/min | 3 mL/min | 3 mL/min | The speed of the pump between two images |
| **Stabilization Delay** | 1.5 s | 0.5 s | 0.5 s | The wait after pumping, so that the objects stop moving before the image is taken |

The page computes two volumes from them, which are written in your data:

- **Volume Imaged**: the image width × its height × the flow cell thickness × the number of images. It is the volume of water you really looked at.
- **Total Volume Pumped**: the volume between images × the number of images.

How an image is taken is explained in [Sample imaging](../reference/software/functionalities/sample-imaging.md).

## 5. Segmentation: find the objects

Open **Segmentation**. Its table lists the acquisitions on the PlanktoScope, with their date, project, sample, acquisition ID, magnification, operator and number of images.

![The Segmentation page: the Progress bar, then the list of acquisitions with the Segment button](images/dashboard/segmentation.png)

1. The folder icon opens the raw images in a new tab, if you want to look at them first.
2. Press **Segment** on your acquisition. A window recalls its project, sample, operator and number of images.
3. Check the **Minimal area-equivalent diameter (µm)**: objects smaller than this are left out. It is 20 µm by default.
   For a net sample, the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) advises the mesh of your net, or more: the net does not keep smaller objects reliably.
4. Press **Segment**. The progress is shown at the top of the page. When it is done, the button of the acquisition reads **Done** and the acquisition appears on **Validation**.

You can press **Segment** on several acquisitions: they wait in a queue, and their button reads **Queued**. **Open segmentation queue** shows the queue, where you can change the order of the pending acquisitions, remove one, **Stop current** or **Stop queue**.

What the segmentation does to the images is explained in [Image segmentation](../reference/software/functionalities/segmentation.md).

## 6. Validation: check the quality, then export

Open **Validation**. Its table lists the segmented acquisitions, with their number of images and of objects.

![The Validation page: Open, download and bin icons at the end of the line](images/dashboard/validation.png)

1. Press **Open** on your acquisition. The page shows its metadata, nine **Quality Control** panels and the **Gallery** of the objects found.
2. Read the panels: each one gives a verdict. [Check the quality](quality-control.md) explains each panel and what to do when it warns.
3. Look at the gallery. You can zoom, filter by ID, sort by a measurement, and click an object to see its measurements in pixels and in µm.
4. If the panels and the gallery look right, press the download icon of the acquisition (**Download .zip**) to get its EcoTaxa file. See [Get your data out](your-data.md).

If they do not look right, fix the cause and take a new acquisition.

| To remove | Use | What is erased |
| --- | --- | --- |
| The objects of an acquisition, to segment it again with another minimal diameter | The bin icon on **Validation** (**Delete segmentation**), then **Confirm Reset** | The objects, the working images and the EcoTaxa zip. The raw images stay, and the acquisition can be segmented again. |
| The raw images of an acquisition | The bin icon on **Segmentation** (**Delete acquisition**), then **Delete permanently** | The raw images and their metadata |

Neither can be undone: [copy what you want to keep](your-data.md#copy-your-data-to-your-computer) first.

## 7. After the acquisition

1. Rinse the fluidic path with distilled water. See [Clean after each use](maintenance.md).
2. Shut the PlanktoScope down: open the menu with the name of your PlanktoScope (top right) and choose **Shutdown**. Wait before you unplug it; on a PlanktoScope v3.0, wait until the screen shows `OFF`.

For a full field protocol, see [Protocol](index.md#protocol).
