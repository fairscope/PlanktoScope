# Run the segmenter on your computer

The segmenter finds the objects in the images of an acquisition. It cuts out one image per object, measures each one and writes the table for EcoTaxa. On a PlanktoScope it runs as a service. You can also run it on your computer: to try a change in its code, or to segment faster.

This page takes you from nothing to a segmented folder.

!!! info

    These steps were run from the first to the last on Debian 13 (arm64), in December 2026, except stopping the Mosquitto service. On macOS, only `uv sync` was tried.

## What you need

- [Git](https://git-scm.com/).
- [uv](https://docs.astral.sh/uv/getting-started/installation/), which installs Python and the libraries of the segmenter.
- [Mosquitto](https://mosquitto.org/download/): the MQTT broker, with its two command-line tools `mosquitto_pub` and `mosquitto_sub`.

On Debian or Ubuntu:

```sh
sudo apt install git mosquitto mosquitto-clients
```

On macOS, with [Homebrew](https://brew.sh/):

```sh
brew install git mosquitto
```

On Debian and Ubuntu, the package also starts a Mosquitto service. It holds port 1883, which the broker below needs. Stop it:

```sh
sudo systemctl stop mosquitto
```

The service starts again with the computer: stop it again after a restart.

## 1. Get the code

```sh
git clone https://github.com/fairscope/PlanktoScope.git
cd PlanktoScope/segmenter
uv sync --python ">=3.13.5,<3.14"
```

Keep the `--python` option. The PlanktoScope runs the segmenter with Python 3.13. Without this option, uv may choose Python 3.15, for which Pillow has no ready-made package: the install then fails while it builds Pillow.

## 2. Start a broker

The parts of the PlanktoScope talk to each other through MQTT messages. The segmenter connects to the broker on port 1883 of your computer. The port cannot be changed. To use a broker on another computer, set `MQTT_HOSTNAME` to its name when you start the segmenter.

Save this as `mosquitto.conf`:

```
listener 1883 localhost
protocol mqtt

listener 9001 localhost
protocol websockets

allow_anonymous true
```

This broker lets anyone in without a password. `localhost` keeps it closed to the other computers of your network. The segmenter needs only port 1883. Port 9001 is for the web pages of the PlanktoScope, if you also run them.

Start the broker in its own terminal, and leave it running:

```sh
mosquitto -c mosquitto.conf
```

If the terminal answers `command not found`, give the full path. On Debian it is `/usr/sbin/mosquitto`. On macOS, Homebrew may put it in `$(brew --prefix)/sbin/`.

Start the broker before the segmenter. The segmenter connects once, when it starts. If no broker answers then, it stays deaf until you restart it.

## 3. Put an acquisition in the data folder

The segmenter reads and writes in one data folder. By default it is the `data` folder at the top of the repository, next to `segmenter`. Git ignores it. To use another folder, set `PLANKTOSCOPE_DATA_PATH` when you start the segmenter.

An acquisition is a folder inside `data/img/`, at any depth. It holds the images, as `.jpg` files, and a `metadata.json` file. On a PlanktoScope the acquisitions are in `/home/pi/data/img/`. You can copy one from there to the same place under your `data/img/`.

If you have no acquisition at hand, make a small one. Save this as `make_acquisition.py`, in the `segmenter` folder:

```python
# Writes a made-up acquisition: 3 frames of dark discs on a light background.
import json
import pathlib
import sys

import cv2
import numpy as np

folder = pathlib.Path(sys.argv[1])
folder.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(1)
for frame in range(3):
    image = np.full((600, 800, 3), 200, dtype=np.uint8)
    for _ in range(20):
        centre = (int(rng.integers(50, 750)), int(rng.integers(50, 550)))
        cv2.circle(image, centre, int(rng.integers(10, 40)), (40, 40, 40), -1)
    cv2.imwrite(str(folder / f"frame_{frame}.jpg"), image)
metadata = {
    "sample_project": "test",
    "sample_id": "TEST-made-up",
    "acq_id": "TEST-made-up_1",
    "acq_camera_resolution": "800x600",
    "process_pixel": 0.75,
}
(folder / "metadata.json").write_text(json.dumps(metadata, indent=2))
```

Then run it from the `segmenter` folder, with the libraries uv installed:

```sh
uv run python make_acquisition.py ../data/img/test/TEST-made-up
```

`metadata.json` needs at least `sample_project`, `sample_id`, `acq_id` and `acq_camera_resolution`. Without the first three, the segmentation fails at once. Without `acq_camera_resolution`, the EcoTaxa export fails. `process_pixel` is the size of one pixel, in µm. Without it, the measurements and the minimum object size are in pixels.

## 4. Start the segmenter

In a second terminal, in the `segmenter` folder:

```sh
uv run main.py
```

Wait for the line `Segmenter is READY!`. If the log shows `ConnectionRefusedError` before it, no broker answered: start the broker, then restart the segmenter.

With another data folder:

```sh
PLANKTOSCOPE_DATA_PATH=/path/to/your/data uv run main.py
```

## 5. Send the segment command

In a third terminal, follow what the segmenter says:

```sh
mosquitto_sub -v -t status/segmenter
```

In a fourth terminal, print the full path of the acquisition, from the `segmenter` folder:

```sh
realpath ../data/img/test/TEST-made-up
```

If you set `PLANKTOSCOPE_DATA_PATH`, start the path exactly as you wrote it there instead.

Then send the command, with that path in place of the example:

```sh
mosquitto_pub -t segmenter/segment -m '{"action": "segment", "path": ["/home/me/PlanktoScope/data/img/test/TEST-made-up"], "settings": {}}'
```

The third terminal shows the steps:

```
status/segmenter {"status":"Started"}
status/segmenter {"status":"Calculating flat"}
status/segmenter {"status":"Segmenting image frame_0.jpg, image 1/3"}
status/segmenter {"status":"Segmenting image frame_1.jpg, image 2/3"}
status/segmenter {"status":"Segmenting image frame_2.jpg, image 3/3"}
status/segmenter {"status":"Done"}
```

Follow these rules in every `segment` command:

- `path` is a list, even for one folder. Give the full path. Write it the same way as the data folder: the segmenter finds the sub-folders by cutting the start of the path as text.
- Never leave `path` out, and never give it as plain text. In both cases the segmenter walks through the whole disk, from `/`, and tries to segment every acquisition it finds there.
- Always give `settings`. Use `{}` for the default settings. Without `settings`, the segmenter answers `Started`, then the command fails with an error in the log. The segmenter itself keeps running.
- An acquisition that is already segmented is skipped. To segment it again, give `"settings": {"force": true}`.

All the settings are described in the [MQTT API](../../reference/software/interfaces/mqtt.md#segmenter).

## 6. Find the results

Everything is written in the data folder. `<acquisition>` stands for the path of the acquisition below `data/img/`, here `test/TEST-made-up`.

| Where | What |
| --- | --- |
| `data/objects/<acquisition>/` | One image per object, and the table `ecotaxa_<…>.tsv` with the measurements |
| `data/export/ecotaxa/` | The zip for EcoTaxa: the object images and the table, named after the sample and the acquisition, here `ecotaxa_TEST-made-up_1.zip` |
| `data/clean/<acquisition>/` | Control images: the background (`flat_color.jpg`), and one folder per image with its masks. The folder is always created, but it stays empty when the setting `keep` is `false`. The default is `true` |
| `data/img/<acquisition>/done.txt` | Marks the acquisition as segmented. |

What each file holds is explained in [Image segmentation](../../reference/software/functionalities/segmentation.md#5-results).

## Stop

To stop a segmentation and keep the segmenter running:

```sh
mosquitto_pub -t segmenter/segment -m '{"action": "stop"}'
```

It stops after the current image, and answers `Interrupted`. The acquisition is not marked as segmented. The EcoTaxa zip may still be written, with the objects found so far.

To stop the segmenter, press Ctrl+C in its terminal. On Linux, it sends `{"status":"Dead"}` before it ends. Then stop the broker the same way.

## Change the code

Restart the segmenter after each change: it reads its code only when it starts. Before you propose a change, delete `make_acquisition.py` if you made it, then in the `segmenter` folder:

```sh
uv run poe fmt
uv run poe check
```

The first command formats the code. The second checks the format and the code, and runs the tests.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `ConnectionRefusedError` in the log, then `Segmenter is READY!`, and the commands do nothing | The broker started after the segmenter. Restart the segmenter |
| `An exception was raised during the segmentation: 'acq_camera_resolution'.` | Add this field to `metadata.json`. The text gives the name of the missing field |
| `Started`, then nothing | The command has no `settings`. Add `"settings": {}` |
| `Done` at once, and no new files | The acquisition is already segmented: add `"force": true` to `settings`. Or there is no `metadata.json` at this path: check how it is written |
| `An exception was raised during the segmentation: list index out of range.` | The path is not written the same way as the data folder. Use the path that `realpath` gives |
