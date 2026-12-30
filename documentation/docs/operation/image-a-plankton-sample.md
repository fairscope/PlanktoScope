# Image a plankton sample

This page follows one sample from the net to EcoTaxa, on a PlanktoScope v3.0 with its 2026 software. Each step ends with what you must see before you go on.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    With a v2.6, follow the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5).

![The six steps: collect, prepare, focus, acquire, find the objects, rinse](images/protocols/six-steps.webp)

## What you need

- A PlanktoScope v3.0, switched on, with its [flow cell](https://www.fairscope.com/docs/planktoscope-v3/flow-cell) and its [tubes](https://www.fairscope.com/docs/planktoscope-v3/fluidic-line) in place.
- The sieve of the optic line that is mounted.
- A plankton net, or a culture.
- Filtered water of the same kind as the sample, to dilute it if needed.
- Distilled water, to rinse.

## 1. Collect, and write it down

[Tow the net](sample-collection.md), then fill in this sheet before you leave the site. Nothing on it can be found again later.

| Write down | Your sample |
| --- | --- |
| Date and time of the start, in UTC |   |
| Latitude and longitude of the start |   |
| Net: mouth in cm, length in cm, mesh in µm |   |
| Minimum and maximum depth, in m |   |
| Filtered volume, in L |   |
| Collected volume, in mL, before the sieve |   |
| Sieve used, in µm (step 2) |   |
| Concentration Factor: 1, halved at each dilution (step 3) |   |

For a horizontal tow, add the time and the position of the end. For a culture, the date is enough.

**Go on when** the sheet is full, except the last two rows. Image the sample as soon as you can.

## 2. Prepare the sample

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The sample poured through the sieve into a beaker (here the 200 µm sieve, for the optic line 300)](images/first-acquisition/sieve.webp)
**Sieve it.** 85 µm for the optic line 100, 200 µm for the 300, 400 µm for the 500.
</div>
<div markdown>
![The sample in the syringe, and the cannula going back into it](images/first-acquisition/fill-syringe.webp)
**Load it.** Mix gently, pour it into the syringe, and put the cannula of the bubbler back.
</div>
</div>

**Go on when** the syringe holds the sample and no large object is left in it.

## 3. Focus and calibrate

First open **Acquisition** and check that the magnification is the one of the optic line that is mounted. Nothing in the images shows a wrong choice, and the calibration depends on it, because the light changes with the lenses. If you change it, press **Confirm & Update** and run the calibration that opens.

Then open **Preview** and use the controls in this order.

![The controls of the Preview page: 1 Light, 2 Pump, 3 Focus, 4 Bubbler, 5 Calibration](images/first-acquisition/preview.webp)

1. **Light**: press **On**.
2. **Pump**: press **Forward** until the sample fills the flow cell.
3. **Focus**: press **Near** or **Far** until the objects are sharp. Start with large moves. Dust on a wall of the flow cell can look sharp too, but the right focus is halfway between the two walls.
4. **Bubbler**: choose the lowest setting that keeps the sample mixed.
5. **Calibration**: press **Calibrate**, then **Start calibration**.

Then compare your image with these.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sharp organisms, well apart, on an even background](images/first-acquisition/image-good.webp)
**Good.** Sharp, well apart, on an even background. It shows sharpness and spacing, not the number of objects to aim at.
</div>
<div markdown>
![The same image, blurry](images/first-acquisition/image-blurry.webp)
**Blurry.** Focus again.
</div>
<div markdown>
![An image with many organisms that overlap](images/first-acquisition/image-dense.webp)
**Too dense.** Dilute the sample.
</div>
</div>

The blurry image is the good image, edited. The dense image is a montage of organisms from the same acquisition.

To dilute, mix one volume of sample with one volume of filtered water, load it again, and write a **Concentration Factor** of 0.5. If you dilute again, halve it again: 0.25.

**Go on when** the objects are sharp and do not touch.

## 4. Acquire

1. Open **Metadata** and copy your sheet into it. The page keeps the values of the last sample: check each field.
2. Open **Acquisition** and check the magnification once more. If you change it now, calibrate again.
3. Set the **Number of Images** to 3, press **Start**, and open the images with the folder icon of the **Segmentation** page. Focus again if they are not sharp.
4. Count the objects in one of the three images, then set the real **Number of Images**.
5. Open **Advanced Parameters**: the **Total Volume Pumped** must be less than the sample in the syringe, so that the pump does not draw air.
6. Press **Start** and stay near the instrument, to see a bubble or a clog.

`number of images = 1000 ÷ objects in one image`, rounded up

![The Acquisition page: 1 magnification, 2 Acquisition ID, 3 Number of Images, 4 Start](images/first-acquisition/acquisition.webp)

Aim at 1,000 to 2,000 objects. With 20 objects in an image, 1,000 objects take 50 images. With 30, they take 34.

**Go on when** all the images are taken.

??? note "If the sample waited in the tube"

    Organisms settle in a tube as they do in a jar. Pump about 1 mL at a high flow rate first, to flush them out.

??? note "Which name to give"

    Choose a **Sample ID** that no other sample has: the station, the date, a number. For example `pier_2027-03-04`. Do not use `/`.

    The **Acquisition ID** tells the runs of one sample apart. The dashboard adds 1 after each run, so the test of 3 images and the real run have two different ones.

## 5. Find the objects, check, export

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A real image with a blue box around each object](images/first-acquisition/segment-2-objects.webp)
**Segment** finds each object of each image.
</div>
<div markdown>
![The three objects, each cut out in its own frame](images/first-acquisition/segment-3-cutouts.webp)
Each object becomes a small image with its measurements.
</div>
</div>

1. On **Segmentation**, press **Segment** on the real run, not on the test. A window opens.
2. In it, set the **Minimal area-equivalent diameter** to the mesh of your net, or more, then press **Segment**. The net does not keep smaller objects reliably.
3. When it is done, press **Open** on **Validation** and read the nine [quality panels](quality-control.md). If one is red, fix the cause and take the run again.
4. Look at the gallery: are they organisms, and are they whole?
5. Download the zip of the run and [import it into EcoTaxa](your-data.md#load-an-acquisition-into-ecotaxa).

**Go on when** EcoTaxa shows the same number of objects as **Validation**. Keep the sample until then.

## 6. Rinse

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Distilled water poured into the syringe, and the waste container filling](images/first-acquisition/rinse.webp)
</div>
<div markdown>
Fill the syringe with distilled water and pump it at a high flow rate.

| Flow cell | Flow rate |
| --- | --- |
| 100 µm | 5 mL/min |
| 300 µm | 15 mL/min |
| 500 µm | 20 mL/min |
</div>
</div>

**You are done when** **Preview** shows no plankton in the flow cell. If you stop for the day, [store the flow cell](https://www.fairscope.com/docs/planktoscope-v3/clean-and-store) and shut the PlanktoScope down from the menu.

## After this protocol

The counts say how many organisms were in the images. To turn them into concentrations or biovolumes, follow step 18 of the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5).

??? note "Where the numbers come from"

    The aim of 1,000 to 2,000 objects, the mesh of the net as minimal diameter and the 1 mL to flush the line come from the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) of Adélaïde Perruchon, Hugo Zaccomer and Fabien Lombard.

    The sieves come from [Sample collection](sample-collection.md). The flow rates to rinse come from the v3.0 guide [Clean and store](https://www.fairscope.com/docs/planktoscope-v3/clean-and-store).
