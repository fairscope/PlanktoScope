# Camera settings

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    You do not have to set the camera of the PlanktoScope by hand. The **camera calibration** of the Preview page sets the light and the white balance for you. Run it at the start of each session, as described in [Calibrate](../../../operation/calibration.md).

## Who sets what

| Setting | Who sets it | By hand, on the Calibration page |
| --- | --- | --- |
| Light intensity | The camera calibration, until the background is at 230 out of 255 | [Lightness](../../../operation/calibration.md#lightness) |
| White balance | The camera calibration, until the background is grey | [White Balance](../../../operation/calibration.md#white-balance) |
| Exposure time and sensitivity | Nobody: they keep their start values, 125 µs and ISO 150 | None. Only the [MQTT API](../interfaces/mqtt.md#camera-settings) changes them |

The rest of this page explains these settings, for those who drive the camera from the MQTT API.

The camera of the PlanktoScope is a [Raspberry Pi High Quality Camera](https://www.raspberrypi.com/products/raspberry-pi-high-quality-camera/), driven with the [picamera2](https://datasheets.raspberrypi.com/camera/picamera2-manual.pdf) library.

## Brightness

Three things make the image brighter or darker. One of them, the exposure time, stays very short, 125 µs or one eight-thousandth of a second, because an organism that still moves would leave a trail.

| Setting | Unit | Default | Effect |
| --- | --- | --- | --- |
| Light intensity | 0 to 1 | Set by the camera calibration | More light gives a brighter image, with no drawback until the background saturates. It is the first setting to change |
| Exposure time (`shutter_speed`) | µs | 125 | A longer exposure gives a brighter image, and more blur on anything that still moves. Keep it short |
| Sensitivity (`iso`) | | 150 | A higher value amplifies the signal of the sensor: brighter image, more noise |

The sensitivity is sent to the sensor as an analogue gain: `gain = iso / 43.24`, so that ISO 100 is a gain of 2.3125. ISO 150 is a gain of 3.47. The gain goes from 0 to 16.

A transparent organism only shows by the little light that it holds back. A dark background hides it from the segmenter, and a saturated one erases its details, so the target is a background that is bright but not saturated, with a lightness around 230 on a scale of 255. The [quality control](../../../operation/quality-control.md) checks it on each acquisition.

## Colours

The white balance is the pair of gains applied to the red and the blue channels, relative to green. A higher red gain makes the image redder, a higher blue gain makes it bluer.

| Mode | What happens | Use |
| --- | --- | --- |
| Fixed gains (`white_balance: "off"`) | The gains you set are used for every image | Always, for data you want to compare |
| Automatic (`white_balance: "auto"`) | The camera changes the gains all the time, from what it sees | Not for acquisitions: a sample rich in one colour would shift the colours of all the others |

The camera calibration finds the two gains that make the empty background grey, and keeps them fixed. Each gain goes from 0 to 32. In the MQTT API, they are multiplied by 100: `199` is a gain of 1.99.
