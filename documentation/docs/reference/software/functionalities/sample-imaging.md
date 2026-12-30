# Sample imaging

When the PlanktoScope takes an image, the water in its flow cell is **stopped**. This is called stop-flow imaging.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

For each image, the PlanktoScope repeats three steps:

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The tube around the rollers of the pump](../images/cycle-pump.webp)
**1. Pump** a small volume, to bring new sample in front of the camera.
</div>
<div markdown>
![Objects that move are stretched on the image](../images/cycle-wait.webp)
**2. Wait** for the flow to stop. An image taken now would be blurred, like this one.
</div>
<div markdown>
![The same objects, sharp](../images/cycle-image.webp)
**3. Take** one image.
</div>
</div>

The blur of the second image was added to a real image.

## Why stop the flow

The camera does not take the whole image at once. It reads its sensor line by line (a [rolling shutter](https://en.wikipedia.org/wiki/Rolling_shutter)), and an organism that moves during the reading comes out distorted. Once the water is still, an affordable camera with a high resolution shows it sharp, in its true shape.

## The settings

The settings are on the [Acquisition page](../../../operation/user-interface.md#acquisition) of the dashboard. The last three are under **Advanced Parameters**; choosing a magnification fills them.

| Setting | What it changes | High Mag | Medium Mag | Low Mag |
| --- | --- | --- | --- | --- |
| Number of Images | How many times the sequence runs | 10 by default | | |
| Volume between images | Volume pumped at step 1 | 3 µL | 6 µL | 15 µL |
| Flowrate between images | Nothing for now: see below | 1 mL/min | 3 mL/min | 3 mL/min |
| Stabilization Delay | Wait of step 2 | 1.5 s | 0.5 s | 0.5 s |

!!! warning "The pump runs at 2 mL/min, whatever the flow rate shown"

    In v2026.0.1, the **Flowrate between images** does not reach the pump: during an acquisition, it always runs at 2 mL/min. The value shown is still written in your data, in the column `acq_interframe_flowrate`. The other settings work as shown.

## Choose the volume between images

Each image shows a fixed volume of sample, the field of view of the camera multiplied by the depth of the flow cell. It is a small volume. At Medium Mag, one drop of water, about 50 µL, fills 24 images.

![Three cases: the images overlap, the images follow one another, or gaps stay between the images](../images/volume-between.webp)

- If the volume pumped between two images is **smaller** than this volume, part of the sample is seen twice, and the same object can be counted twice.
- If it is **larger**, part of the sample passes without being seen. Nothing is counted twice, and the acquisition goes through the sample faster.

The volume that comes with each magnification is larger than one image:

| | High Mag | Medium Mag | Low Mag |
| --- | --- | --- | --- |
| Size of a pixel | 0.53 µm | 0.75 µm | 1.34 µm |
| Width × height of one image | 2.15 × 1.61 mm | 3.04 × 2.28 mm | 5.44 × 4.07 mm |
| Thickness of the flow cell | 100 µm | 300 µm | 500 µm |
| **Volume of one image** | 0.35 µL | 2.08 µL | 11.07 µL |
| **Volume between images** | 3 µL | 6 µL | 15 µL |

One image is 4056 × 3040 pixels.

The dashboard computes both totals for you, under Advanced Parameters: **Volume Imaged** and **Total Volume Pumped**.

| Total | How it is computed |
| --- | --- |
| Volume Imaged | Width × height of the image × thickness of the flow cell × number of images |
| Total Volume Pumped | Volume between images × number of images |

For 10 images:

| | High Mag | Medium Mag | Low Mag |
| --- | --- | --- | --- |
| Volume Imaged | 0.003 mL | 0.021 mL | 0.111 mL |
| Total Volume Pumped | 0.030 mL | 0.060 mL | 0.150 mL |

- Both are for the number of images you ask for, even if you stop the acquisition early.
- Both are shown and saved with three decimals. With few images at High Mag, the rounding counts: 10 images are 0.00346 mL, saved as 0.003 mL. Take more images, or compute the volume again from the formula.

## Choose the stabilization delay

If the delay is too short, the objects still move when the image is taken, and they look stretched or tilted. If it is longer than needed, the acquisition only takes more time. Heavy objects keep sinking in the flow cell during the wait, so a very long delay does not help either.

## Pause, resume, stop

**Pause Acquisition** waits for the end of the current image; **Resume Acquisition** goes on with the next one. **Stop** ends the acquisition, and the images already taken are kept.

## Where the images go

Each image is saved as soon as it is taken.

| | Rule | Example |
| --- | --- | --- |
| Folder | Sampling date, then sample, then acquisition, in `/home/pi/data/img/` | `2026-06-12/Bay_survey_Station_4/Bay_survey_Station_4_1/` |
| Name | Date and time of the image, in UTC, to the microsecond | `2026-06-12_09-41-07-318204.jpg` |

The settings are saved beside the images, in `metadata.json`, at the end of the acquisition. See [Where the data are](../../../operation/your-data.md#where-the-data-are).

## For developers

The sequence is run by the imager, on the `image` command of the [MQTT API](../interfaces/mqtt.md#run-an-acquisition). Its code is in [`controller/imager/stopflow.py`](https://github.com/fairscope/PlanktoScope/blob/main/controller/imager/stopflow.py).
