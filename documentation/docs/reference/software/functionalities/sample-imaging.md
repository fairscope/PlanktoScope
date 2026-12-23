# Sample imaging

The PlanktoScope takes its images with the sample **stopped**. This is called stop-flow imaging.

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

The camera reads its sensor line by line (a [rolling shutter](https://en.wikipedia.org/wiki/Rolling_shutter)). An object that moves during the reading comes out distorted. Stopping the flow gives sharp, undistorted objects with an affordable, high-resolution camera.

## The settings

The settings are on the [Acquisition page](../../../operation/user-interface.md#acquisition) of the dashboard. The last three are under **Advanced Parameters**; choosing a magnification fills them.

| Setting | What it changes | High Mag | Medium Mag | Low Mag |
| --- | --- | --- | --- | --- |
| Number of Images | How many times the sequence runs | 10 by default | | |
| Volume between images | Volume pumped at step 1 | 3 µL | 6 µL | 15 µL |
| Flowrate between images | Speed of the pump at step 1 | 1 mL/min | 3 mL/min | 3 mL/min |
| Stabilization Delay | Wait of step 2 | 1.5 s | 0.5 s | 0.5 s |

## Choose the volume between images

Each image shows a fixed volume of sample: the field of view of the camera multiplied by the depth of the flow cell.

![Three cases: the images overlap, the images follow one another, or gaps stay between the images](../images/volume-between.webp)

- If the volume pumped between two images is **smaller** than this volume, part of the sample is seen twice, and the same object can be counted twice.
- If it is **larger**, part of the sample passes without being seen. Nothing is counted twice, and the acquisition goes through the sample faster.

The dashboard computes both totals for you, under Advanced Parameters: **Volume Imaged** and **Total Volume Pumped**.

| Total | How it is computed |
| --- | --- |
| Volume Imaged | Width × height of the image × thickness of the flow cell × number of images |
| Total Volume Pumped | Volume between images × number of images |

Both are for the number of images you ask for, even if you stop the acquisition early.

## Choose the stabilization delay

If the delay is too short, the objects still move when the image is taken: they look stretched or tilted. If it is longer than needed, the acquisition only takes more time. Heavy objects keep sinking in the flow cell during the wait, so a very long delay does not help either.

## Pause, resume, stop

**Pause Acquisition** waits for the end of the current image; **Resume Acquisition** goes on with the next one. **Stop** ends the acquisition: the images already taken are kept.

## Where the images go

Each image is saved as soon as it is taken, in the folder of the acquisition, and named by its date and time in UTC: `2026-06-12_09-41-07-318204.jpg`. See [Where the data are](../../../operation/your-data.md#where-the-data-are).

## For developers

The sequence is run by the imager, on the `image` command of the [MQTT API](../interfaces/mqtt.md#run-an-acquisition). Its code is in [`controller/imager/stopflow.py`](https://github.com/fairscope/PlanktoScope/blob/main/controller/imager/stopflow.py).
