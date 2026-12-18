# Your first acquisition

!!! tip "In short"

    1. **Preview**: light **On**, pump the sample in, focus, then **Calibrate**.
    2. **Metadata**: describe the sample.
    3. **Acquisition**: choose the magnification, set the number of images, **Start**.
    4. **Segmentation**: **Segment**.
    5. **Validation**: check the quality, then **Download .zip** for EcoTaxa.
    
    Afterwards, rinse the fluidic path with distilled water and shut down from the menu.

This page takes you from a water sample to images, objects and an EcoTaxa file, with the dashboard of the 2026 software. It assumes your PlanktoScope is switched on and that you have opened its dashboard (see [Connect to your PlanktoScope](connect.md)).

The dashboard has one page per step, in this order: **Preview**, **Metadata**, **Acquisition**, **Segmentation** and **Validation**.

```mermaid
flowchart LR
    P["Preview<br/>light, focus"] --> M["Metadata<br/>describe the sample"]
    M --> A["Acquisition<br/>take the images"]
    A --> S["Segmentation<br/>find the objects"]
    S --> V["Validation<br/>check, export"]
```

<!-- Screenshot: images/ui-2026/home.png -->

## 1. Prepare the sample and the fluidic path

1. Sieve your sample with the sieve of the optic line you use, so that no object is larger than the flow cell can take.
2. Check that the flow cell and the flow cell holder of the same optic line are mounted, and that the tubing goes from the sample, through the flow cell, to the pump and a waste container. The instruction manual of your PlanktoScope shows how.
3. Put the inlet tube in the sample.

## 2. Preview: light, focus, sample, calibration

Open **Preview**. It shows the live image of the camera.

<!-- Screenshot: images/ui-2026/preview.png -->

1. **Light**: press **On**.
2. **Pump**: set a volume and press **Forward** until the sample fills the flow cell. **Stop** stops the pump.
3. **Focus**: move the stage with **Near** and **Far** until the objects in the flow cell are sharp. Start with large steps, then smaller ones.
4. **Calibrate**: press it, then **Calibrate** in the window that opens. The PlanktoScope adjusts the light and the colour balance of the camera. Do it with sample or clean water in the flow cell, not air.

On a PlanktoScope v3.0, **Bubbler** blows air into the sample container to keep the organisms in suspension. Choose a speed, or **Off**.

## 3. Metadata: describe your sample

Open **Metadata**. What you enter here is written into every file of the acquisition and into the EcoTaxa export, so take the time to fill it in.

<!-- Screenshot: images/ui-2026/metadata.png -->

1. Fill in the project, the sample and the operator.
2. Choose the **Sampling Gear**. It decides which blocks follow:

    | Sampling gear | Ending point | Net specificity |
    | --- | --- | --- |
    | Horizontal net | Yes | Yes |
    | Vertical net | No | Yes |
    | Niskin bottle | No | No |
    | Lab culture | No | No |
    | Demo / Test | No | No |

3. Set the starting point (and the ending point for a horizontal net) by latitude and longitude. The marker on the map follows.
4. Give the sampling date and time. They are in UTC.
5. Give the volumes. They turn object counts into concentrations later:
    - **Filtered volume**: the volume of water that went through the net or the bottle;
    - **Collected volume**: the volume of the concentrated sample you brought back;
    - **Concentration factor**: how many times the sample was concentrated.

## 4. Acquisition: take the images

Open **Acquisition**. The green banner recalls the sample you described on Metadata: check it.

<!-- Screenshot: images/ui-2026/acquisition.png -->

### Choose the magnification of the parts you mounted

The magnification setting tells the software which lenses and flow cell are in the instrument. It sets the size of a pixel, and through it every size in your data.

| Setting | Optic line | Tube lens | Objective lens | Flow cell | Pixel size |
| --- | --- | --- | --- | --- | --- |
| High Mag (100µm) | 100 | 35 mm | 12 mm | 100 µm | 0.53 µm |
| Medium Mag (300µm) | 300 | 25 mm | 12 mm | 300 µm | 0.75 µm |
| Low Mag (500µm) | 500 | 25 mm | 21.8 mm | 500 µm | 1.34 µm |

!!! warning

    Choose the setting of the parts that are really mounted. A wrong setting scales every size in your data: lengths can be wrong by up to about 2.5 times, areas and volumes by much more. Nothing in the images tells you afterwards.

Changing the magnification starts a new camera calibration.

### Run the acquisition

1. Set the **Number of Images**.
2. Press **Start**. Between two images, the pump moves the sample so that each image shows new water.
3. **Pause**, **Resume** and **Stop** do what they say. Stopping keeps the images already taken.

## 5. Segmentation: find the objects

Open **Segmentation**. Your acquisition is at the top of the table, with its number of images.

<!-- Screenshot: images/ui-2026/segmentation.png -->

1. **Gallery** opens the raw images in a new tab, if you want to look at them first.
2. Press **Segment**. A window recalls the metadata of the acquisition.
3. Check the **Minimal area-equivalent diameter (µm)**: objects smaller than this are left out. It is 20 µm by default.
4. Confirm. The segmentation runs in the background; the acquisition then appears on **Validation**.

## 6. Validation: check the quality, then export

Open **Validation** and press **Open** on your acquisition.

<!-- Screenshot: images/ui-2026/validation.png -->

The **Quality Control** section has nine panels. Each one gives a verdict:

| Panel | What it checks | What to do when it warns |
| --- | --- | --- |
| 1. Lightness calibration | The images are neither too dark nor too bright. | Run **Calibrate** on Preview again. |
| 2. Saturation / flat field | The colour is even across the image. | Run **Calibrate** on Preview again. |
| 3. Cleanness of optical trail | No dirt on the flow cell or the lenses. | Rinse the flow cell; clean the outside of the flow cell and the lenses. |
| 4. Alignment of flowcell | The flow cell fills the image and is lit evenly. | Check that the flow cell sits right in its holder. |
| 5. Object focus quality | The objects are sharp. | Focus again on Preview. |
| 6. Flowcell clogging | Particles do not stick in the flow cell. | Rinse the flow cell; sieve the sample. |
| 7. Sample concentration | There are enough objects per image, but not too many. | Concentrate or dilute the sample. |
| 8. Flow stability | The sample moves evenly between images. | Check the tubing for air and leaks. |
| 9. Spatial distribution | The objects are spread across the image. | Check the alignment and the flow. |

The **Gallery** section shows every object found, with its measurements. You can zoom, filter by ID and sort by a measurement.

<!-- Screenshot: images/ui-2026/validation-gallery.png -->

If the panels and the gallery look right, download the EcoTaxa zip with **Download .zip** (see [Get your data out](your-data.md)). If they do not, fix the cause and take a new acquisition; you can delete the bad one from the tables of Segmentation and Validation. A deletion cannot be undone.

## 7. After the acquisition

1. Rinse the fluidic path with distilled water. See [Clean after each use](maintenance.md).
2. Shut the PlanktoScope down from the menu (**Shutdown**) before you unplug it.

For a full field protocol, see the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5).
