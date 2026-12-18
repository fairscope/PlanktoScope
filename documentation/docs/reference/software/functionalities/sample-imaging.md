# Sample imaging

!!! tip "In short"

    The PlanktoScope takes its images with the sample **stopped**. For each image, it:

    1. pumps a small volume, to bring new sample in front of the camera,
    2. waits for the flow to stop,
    3. takes one image.

    This is called stop-flow imaging. It repeats until the number of images you asked for is reached.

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

- If the volume pumped between two images is **smaller** than this volume, part of the sample is seen twice, and the same object can be counted twice.
- If it is **larger**, part of the sample passes without being seen. Nothing is counted twice, and the acquisition goes through the sample faster.

The dashboard computes both totals for you, under Advanced Parameters: **Volume Imaged** and **Total Volume Pumped**.

## Choose the stabilization delay

If the delay is too short, the objects still move when the image is taken: they look stretched or tilted. If it is longer than needed, the acquisition only takes more time. Heavy objects keep sinking in the flow cell during the wait, so a very long delay does not help either.

## For developers

The sequence is run by the imager, on the `image` command of the [MQTT API](../interfaces/mqtt.md#run-an-acquisition). Its code is in [`controller/imager/stopflow.py`](https://github.com/fairscope/PlanktoScope/blob/main/controller/imager/stopflow.py).
