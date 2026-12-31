# Your first acquisition

A first acquisition with a PlanktoScope takes a sample of water through five pages of the dashboard. It ends with one picture of each object found, its measurements, and a file for EcoTaxa.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px;font-size:15px;line-height:1.4;margin:0 0 24px" markdown>
<div markdown>
![Sharp organisms on a light background](images/first-acquisition/step-preview.webp)
**[Preview](#preview)**<br/>Light, pump, focus
</div>
<div markdown>
![The Sampling Gear buttons](images/first-acquisition/step-metadata.webp)
**[Metadata](#metadata)**<br/>Describe the sample
</div>
<div markdown>
![A stack of images](images/first-acquisition/step-acquisition.webp)
**[Acquisition](#acquisition)**<br/>Take the images
</div>
<div markdown>
![A blue box around each object of an image](images/first-acquisition/step-segmentation.webp)
**[Segmentation](#segmentation)**<br/>Find the objects
</div>
<div markdown>
![Three of the objects, each cut out of the image](images/first-acquisition/step-validation.webp)
**[Validation](#validation)**<br/>Check, then export
</div>
</div>

Before you start, switch the PlanktoScope on and [open its dashboard](connect.md).

## Prepare the sample {: #prepare }

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A beaker poured through the sieve into another beaker (here the 200 µm sieve, for the optic line 300)](images/first-acquisition/sieve.webp)
**Sieve it** with the sieve of the optic line you use, so that no object is too large for the flow cell. [Which sieve?](sample-collection.md#before-the-acquisition)
</div>
<div markdown>
![The path of the water: syringe, flow cell, pump, waste container](images/first-acquisition/fluidic-line.webp)
**Check the path**: sample, flow cell, pump, waste. The flow cell and its holder must come from the same optic line.
</div>
<div markdown>
![The sample in the syringe, and the cannula going back into it](images/first-acquisition/fill-syringe.webp)
**Mix gently and pour** the sample into the syringe. Then put the cannula of the bubbler back.
</div>
</div>

Keep the sample mixed until the end, because organisms that settle are counted wrong, and clog the tubing.

## 1. Preview: light, pump, focus {: #preview }

![The controls of the Preview page, numbered in the order of use: 1 Light, 2 Pump, 3 Focus, 4 Bubbler, 5 Calibration](images/first-acquisition/preview.webp)

1. **Light**: press **On**.
2. **Pump**: press **Forward** until the sample fills the flow cell.
3. **Focus**: press **Near** or **Far** until the objects are sharp. Start with a large **Distance**, then a smaller one.
4. **Bubbler**: choose the lowest value that keeps the sample mixed.
5. **Calibration**: press **Calibrate**, then **Start calibration**. Do it with sample or clean water in the flow cell, not air.

### Is the image good?

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sharp organisms, well apart, on an even background](images/first-acquisition/image-good.webp)
**Good.** Sharp objects that do not touch, on an even background.
</div>
<div markdown>
![The same image, blurry](images/first-acquisition/image-blurry.webp)
**Blurry.** Focus again.
</div>
<div markdown>
![An image with many organisms that overlap](images/first-acquisition/image-dense.webp)
**Too dense.** [Dilute the sample](sample-collection.md#before-the-acquisition).
</div>
<div markdown>
![The same image, black on its left side](images/first-acquisition/image-dark-edge.webp)
**Dark edge.** Seat the flow cell again in its holder.
</div>
</div>

The blurry and dark-edge images are the good image, edited to show each fault. The dense image is a montage of organisms from the same acquisition.

??? tip "The focus is hard to find"

    - The flow cell has two walls. Droplets, dust and bubbles stuck on them are sharp at the near wall or at the far wall: the right focus is halfway between the two.
    - One side sharp and the other blurry: the flow cell is tilted. Seat it again in its holder.
    - The sample waited in the tubing: pump about 1 mL at a high flow rate first, to flush what has settled.
    - Bubbles in the image: lower the **Bubbler**, and keep its air away from the inlet of the flow cell.

??? info "What the calibration does"

    It adjusts the colour balance of the camera, then the intensity of the light. See [Calibrate](calibration.md#camera-calibration).

    ![The Calibration window, with the live image and the Start calibration button](images/first-acquisition/calibration-window.webp)

## 2. Metadata: describe the sample {: #metadata }

This page is the label of your sample, and what you write on it goes into every file and into the EcoTaxa export. The page saves by itself. It also keeps the values of the previous sample, so **check every field for each new sample**.

![The top of the Metadata page: 1 Sample Information, 2 Sampling Gear, 3 Starting point](images/first-acquisition/metadata-1.webp)

1. **Sample Information**: the project, the sample and the operator. Give each sample its own **Sample ID**: a station, a date, a replicate number. Do not use `/`.
2. **Sampling Gear**: it decides which fields follow.
3. **Starting point**: date and time in UTC, then latitude and longitude. For a horizontal net, fill in **Ending point** too.

![The bottom of the Metadata page: 4 Net Specificity, 5 Sample information](images/first-acquisition/metadata-2.webp)

<ol start="4" style="counter-reset:psd 3" markdown>
<li markdown>**Net Specificity**: opening diameter and length in cm, mesh in µm.</li>
<li markdown>**Sample information**: volumes, sieve mesh, and depths. The volumes turn counts into concentrations later.</li>
</ol>

The **i** next to each field explains it.

??? info "The three volumes"

    | Field | Unit | What it is |
    | --- | --- | --- |
    | **Filtered volume** | L | The water that went through the net |
    | **Collected Volume** | mL | The concentrated sample you brought back |
    | **Concentration Factor** | × | How many times you concentrated the sample after that |

??? info "Which fields each sampling gear asks for"

    | Sampling gear | Ending point | Net specificity | Filtered volume | Depth, sieve, collected volume, concentration factor |
    | --- | --- | --- | --- | --- |
    | Horizontal Net | Yes | Yes | Yes | Yes |
    | Vertical Net | No | Yes | Yes | Yes |
    | Niskin bottle | No | No | No | Yes |
    | Lab culture | No | No | No | No |
    | Demo / Test | No | No | No | No |

## 3. Acquisition: take the images {: #acquisition }

The green banner recalls the sample you described. Check it first.

![The Acquisition page: 1 magnification, 2 Acquisition ID, 3 Number of Images, 4 Start](images/first-acquisition/acquisition.webp)

1. **Magnification**: choose the one of the optic line that is mounted.
2. **Acquisition ID**: it must be new for this sample and this date. The dashboard adds 1 after each acquisition.
3. **Number of Images**: 10 is enough for a test only. For counts, plan about 35 to 70, with some 30 objects in each image.
4. Press **Start**, on the right: **Stop** is in blue as long as no acquisition runs. Stay near the PlanktoScope, to see an air bubble or an object stuck in the flow cell.

<span id="magnification"></span>

!!! warning "Check the magnification twice"

    It sets the size of a pixel. A wrong setting makes lengths wrong by up to about 2.5 times, areas and volumes by much more, and nothing in the images tells you afterwards.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The field of view of the three magnifications, to the same scale](images/first-acquisition/fields-of-view.webp)
What one image shows with each magnification, to the same scale. The circles are 500, 200 and 100 µm wide. The [specifications](https://www.fairscope.com/docs/planktoscope-v3/specifications#optics) give the sizes. The dashboard computes its values from the pixel size, so they can be up to 2% different.
</div>
<div markdown>
![The Hardware Setup window, with the Confirm & Update button](images/first-acquisition/hardware-setup.webp)
When you change it, press **Confirm & Update**. Then run the calibration that opens, because the light changes with the lenses.
</div>
</div>

??? info "Lenses, flow cell and pixel size of each magnification"

    | Setting | Optic line | Tube lens | Objective lens | Flow cell | Pixel size |
    | --- | --- | --- | --- | --- | --- |
    | **High Mag (100µm)** | 100 | 35 mm | 12 mm | 100 µm | 0.53 µm |
    | **Medium Mag (300µm)** | 300 | 25 mm | 12 mm | 300 µm | 0.75 µm |
    | **Low Mag (500µm)** | 500 | 25 mm | 21.8 mm | 500 µm | 1.34 µm |

??? info "How many images do you need?"

    The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) aims at 1,000 to 2,000 objects or more in an acquisition. Divide this number by the number of objects in one image.
    With 30 objects in an image, the number that the [quality check](quality-control.md) counts as good, that is about 35 to 70 images.

    - Before a long acquisition, take one of 3 images. Open them with the folder icon of the **Segmentation** page, and check the focus.
    - In **Advanced Parameters**, check that the **Total Volume Pumped** is less than the sample you have, or the pump will draw air.

??? info "Pause or stop an acquisition"

    **Pause Acquisition** and **Resume Acquisition** hold and restart it. **Stop** ends it and keeps the images already taken.

<span id="advanced-parameters"></span>

??? info "Advanced Parameters"

    Each magnification fills them in. Change them only if you know why.

    | Parameter | High Mag | Medium Mag | Low Mag | What it is |
    | --- | --- | --- | --- | --- |
    | **Flowcell Thickness** | 100 µm | 300 µm | 500 µm | The depth of water in an image |
    | **Volume between images** | 3 µL | 6 µL | 15 µL | The volume pumped between two images |
    | **Flowrate between images** | 1 mL/min | 3 mL/min | 3 mL/min | The speed of the pump between two images |
    | **Stabilization Delay** | 1.5 s | 0.5 s | 0.5 s | The wait after pumping, so that the objects stop moving before the image is taken |

    The page computes two volumes from them, which are written in your data:

    - **Volume Imaged**: the image width × its height × the flow cell thickness × the number of images. It is the volume of water you really looked at.
    - **Total Volume Pumped**: the volume between images × the number of images.

    [Sample imaging](../reference/software/functionalities/sample-imaging.md) explains how an image is taken.

## 4. Segmentation: find the objects {: #segmentation }

The software goes through the images one by one, finds each object, cuts it out and measures it.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A copepod, a small cell and part of a third object on an even, light background](images/first-acquisition/segment-1-image.webp)
**The image** as it was taken (part of it)
</div>
<div markdown>
![The same image, with a blue box around each object](images/first-acquisition/segment-2-objects.webp)
**The objects** found in it
</div>
<div markdown>
![Three pictures, each cut close to its object](images/first-acquisition/segment-3-cutouts.webp)
**One picture per object**, cut close to it. The small ones are enlarged here
</div>
</div>

![The Segmentation page: 1 the folder icon, 2 the Segment button](images/first-acquisition/segmentation.webp)

1. The folder icon opens the raw images, if you want to look at them first.
2. Press **Segment** on your acquisition. A window opens:

![The bottom of the window: 3 Minimal area-equivalent diameter, 4 Segment](images/first-acquisition/segment-window.webp){: style="max-width:460px" }

<ol start="3" style="counter-reset:psd 2" markdown>
<li markdown>**Minimal area-equivalent diameter**: smaller objects are left out. It is 20 µm by default. For a net sample, the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) advises the mesh of your net, or more, because the net does not keep smaller objects reliably.</li>
<li markdown>Press **Segment**. When it is finished, the button reads **Done** and the acquisition appears on **Validation**.</li>
</ol>

??? info "Segment several acquisitions"

    Press **Segment** on each one: they wait in a queue, and their button reads **Queued**. **Open segmentation queue** shows the queue. There you can change the order of the pending acquisitions, remove one, **Stop current** or **Stop queue**.

[Image segmentation](../reference/software/functionalities/segmentation.md) explains what the software does to the images.

## 5. Validation: check, then export {: #validation }

![The Validation page: 1 Open, 2 the download icon](images/first-acquisition/validation.webp)

1. Press **Open**. The page shows the **Quality Control** panels and the **Gallery** of the objects.
2. If they look right, press the download icon (**Download .zip**) to get the EcoTaxa file. See [Get your data out](your-data.md).

![The nine Quality Control panels: some are green, some orange, some red](images/first-acquisition/quality-panels.webp)

A green panel is good, an orange one is to review, and a red one needs an action. [Check the quality](quality-control.md) says what to do for each. If something is wrong, fix the cause and take a new acquisition.

??? info "Look closer at the gallery"

    You can zoom, filter by ID and sort by a measurement. Click an object to see its measurements in pixels and in µm.

!!! warning "Delete an acquisition or its objects"

    Neither can be undone, so [copy what you want to keep](your-data.md#copy-your-data-to-your-computer) first.

    | To remove | Use | What is erased |
    | --- | --- | --- |
    | The objects of an acquisition, to segment it again with another minimal diameter | The bin icon on **Validation** (**Delete segmentation**), then **Confirm Reset** | The objects, the working images and the EcoTaxa zip. The raw images stay, and the acquisition can be segmented again. |
    | The raw images of an acquisition | The bin icon on **Segmentation** (**Delete acquisition**), then **Delete permanently** | The raw images and their metadata |

## When you have finished {: #after }

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Distilled water poured into the syringe, and the waste container filling](images/first-acquisition/rinse.webp)
**Rinse** the fluidic path with distilled water. See [Clean after each use](maintenance.md).
</div>
<div markdown>
![The menu of the dashboard, with Shutdown at the bottom](images/first-acquisition/shutdown.webp)
**Shut down** from the menu at the top right. Unplug only when the screen of the PlanktoScope shows `OFF`.
</div>
</div>

[Image a plankton sample](image-a-plankton-sample.md) gives the whole protocol in short, from the net to the counts in EcoTaxa.
