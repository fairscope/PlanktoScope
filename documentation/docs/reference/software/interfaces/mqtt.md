# MQTT API

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    The pump, the light, the focus and the camera of the PlanktoScope obey short messages, sent with [MQTT](https://mqtt.org/). The dashboard sends them, and your own program can send the same ones.

    1. [Connect](../../../operation/connect.md) your computer to the PlanktoScope.
    2. Connect an MQTT client to `192.168.4.1`, port `1883`. There is no user name and no password.
    3. Publish a command, as JSON text, on the topic of a device. Listen to `status/#` to follow what happens.

    ```sh
    # Follow everything the PlanktoScope reports
    mosquitto_sub -h 192.168.4.1 -t 'status/#' -v

    # Turn the light on
    mosquitto_pub -h 192.168.4.1 -t light -m '{"action":"on"}'

    # Pump 1 mL forward at 3 mL/min
    mosquitto_pub -h 192.168.4.1 -t actuator/pump \
      -m '{"action":"move","direction":"FORWARD","volume":1,"flowrate":3}'
    ```

    `mosquitto_pub` and `mosquitto_sub` come with the [Mosquitto](https://mosquitto.org/download/) clients.

This page describes PlanktoScope OS 2026.

## How it works

```mermaid
flowchart LR
    client[Your program] -->|command| broker{{MQTT broker}}
    broker -->|command| device[Pump, focus, light, imager, segmenter]
    device -->|status| broker
    broker -->|status| client
```

| | |
| --- | --- |
| Broker | Mosquitto, on the PlanktoScope |
| Address | The address of the PlanktoScope: `192.168.4.1` on its own Wi-Fi |
| Ports | `1883` for MQTT, `9001` for MQTT over WebSocket (for a web page) |
| Login | None |
| Payload | A JSON object, as text |

A **command** is a message you publish on the topic of a device. Its `action` field says what to do, and the other fields are its parameters.

A **status** is a message the device publishes on its `status/…` topic. Most carry a `status` field. Subscribe before you send a command, or you may miss the first status.

Some status topics are **retained**: the broker keeps the last message and gives it to you as soon as you subscribe, so you know the current state at once.

A message that is not a valid JSON object is ignored by the devices: no status and no answer.
A message without `action`, or with a wrong parameter, gets no status, unless an error status is listed below.
When a message with a response topic has no `action`, or an `action` they do not know, the pump, the focus, the light, the bubbler and the screen still send their [answer](#get-an-answer-to-one-command), although they did nothing.
With a wrong parameter, do not count on an answer from any of them, and check what you send: a value of the wrong type can stop the program of that device.
On `imager/image`, always give `action`: without it, the imager writes the same error in its log again and again, until it receives the next command.

| Device | Command topic | Status topic | Retained |
| --- | --- | --- | --- |
| [Pump](#pump) | `actuator/pump` | `status/pump` | Yes |
| [Focus](#focus) | `actuator/focus` | `status/focus` | Yes |
| [Light](#light) | `light` | `status/light` | Yes |
| [Bubbler](#bubbler) | `actuator/bubbler` | `status/bubbler` | Yes |
| [Screen](#screen) | `display` | | |
| [Camera and acquisition](#camera-and-acquisition) | `imager/image` | `status/imager` | No |
| [Segmenter](#segmenter) | `segmenter/segment` | `status/segmenter` | No |

### Get an answer to one command

The pump, the focus, the light, the bubbler and the screen also answer in the MQTT 5 request-response way: publish your command with a **response topic** property, and the device publishes its answer on that topic when the command is handled. Any **correlation data** you send comes back with the answer. The answer is always JSON: the value asked for `get-configuration`, `null` for the other pump commands, and `{}` for the focus, the light, the bubbler and the screen.

This is how to read the pump calibration, for example with the [MQTT.js](https://github.com/mqttjs/MQTT.js) library:

```js
import mqtt from "mqtt"

const client = await mqtt.connectAsync("mqtt://192.168.4.1", { protocolVersion: 5 })
await client.subscribeAsync("my-program/answer")
client.on("message", (topic, payload) => console.log(payload.toString()))
// {"pump_steps_per_ml": 3220}

await client.publishAsync("actuator/pump", JSON.stringify({ action: "get-configuration" }), {
  properties: { responseTopic: "my-program/answer" },
})
```

## Pump

Topic `actuator/pump`. Status on `status/pump`, retained.

| Action | Parameters | Effect |
| --- | --- | --- |
| `move` | `direction`: `"FORWARD"` or `"BACKWARD"`<br>`volume`: mL<br>`flowrate`: mL/min, above 0 | Pumps the volume, then stops. A flow rate above the limit of the machine is lowered to that limit: 20 mL/min on a v3.0 |
| `stop` | | Stops the pump |
| `get-configuration` | | Answers `{"pump_steps_per_ml": …}` on the response topic |
| `set-configuration` | `pump_steps_per_ml`: number | Saves the pump calibration: the number of motor steps for 1 mL |

```json
{ "action": "move", "direction": "FORWARD", "volume": 10, "flowrate": 3 }
```

| Status | Meaning |
| --- | --- |
| `{"status": "Started", "duration": 200.0}` | The pump runs. `duration` is the expected time, in seconds |
| `{"status": "Done"}` | The volume has been pumped |
| `{"status": "Interrupted"}` | The pump was stopped by `stop` |

## Focus

Topic `actuator/focus`. Status on `status/focus`, retained.

| Action | Parameters | Effect |
| --- | --- | --- |
| `move` | `direction`: `"UP"` or `"DOWN"`<br>`distance`: mm, 45 at most<br>`speed`: mm/s, optional | Moves the sample stage by the distance. Without `speed`, or above the limit, it moves at the limit of the machine: 5 mm/s |
| `stop` | | Stops the stage |

```json
{ "action": "move", "direction": "UP", "distance": 0.1 }
```

The dashboard shows distances in µm: its 100 µm is `0.1` here.

| Status | Meaning |
| --- | --- |
| `{"status": "Started", "duration": 0.02}` | The stage moves. `duration` is the expected time, in seconds: the number of motor steps divided by the steps per second. It is not rounded: for this move, a v3.0 (40 steps per mm) sends `0.02` and a machine with 27 steps per mm sends `0.019994212962962964` |
| `{"status": "Done"}` | The move is finished |
| `{"status": "Interrupted"}` | The stage was stopped by `stop` |

## Light

Topic `light`. Status on `status/light`, retained.

| Action | Parameters | Effect |
| --- | --- | --- |
| `on` | `value`: intensity from 0 to 1, optional, 1 by default | Turns the LED on at this intensity. `0` turns it off |
| `off` | | Turns the LED off |
| `save` | | On a v3.0, stores the present state in the memory of the LED driver. The driver takes this state when it gets power, then the controller turns the LED off when it starts |

```json
{ "action": "on", "value": 0.5 }
```

| Status | Meaning |
| --- | --- |
| `{"status": "On", "value": 0.5}` | The LED is on, at this intensity |
| `{"status": "Off", "value": …}` | The LED is off |

## Bubbler

Topic `actuator/bubbler`. Status on `status/bubbler`, retained. PlanktoScope v3.0 only.

| Action | Parameters | Effect |
| --- | --- | --- |
| `on` | `value`: power from 0 to 1, optional, 1 by default | Turns the air pump on at this power. `0` turns it off |
| `off` | | Turns the air pump off |
| `save` | | Stores the present state in the memory of the driver of the air pump. The driver takes this state when it gets power, then the controller turns the air pump off when it starts |

| Status | Meaning |
| --- | --- |
| `{"status": "On", "value": 0.5}` | The bubbler is on, at this power |
| `{"status": "Off", "value": 0}` | The bubbler is off |

## Screen

Topic `display`. PlanktoScope v3.0 only. The screen shows the machine name at the top and one line of text at the bottom. The system writes the address of the PlanktoScope there, and `OFF` at shutdown.

| Action | Parameters | Effect |
| --- | --- | --- |
| `configure` | `config`: `{"status": "text"}` | Writes the text at the bottom of the screen |
| `clear` | | Meant to erase the screen. The code marks it as not working yet: do not rely on it |

```json
{ "action": "configure", "config": { "status": "http://192.168.4.1" } }
```

## Camera and acquisition

Topic `imager/image`. Status on `status/imager`.

At start, the imager publishes `{"status": "Starting up"}`, then `{"status": "Ready"}`. It publishes `{"status": "Dead"}` when it stops, and `{"status": "Error: missing camera"}` when no camera answers.

### Camera settings

| Action | Parameters | Effect |
| --- | --- | --- |
| `settings` | `settings`: an object with one or more of the fields below | Changes the camera settings |

| Field of `settings` | Value | Range |
| --- | --- | --- |
| `shutter_speed` | Exposure time, in µs. It must stay within the frame duration limits of the camera | 125 by default |
| `iso` | Sensitivity. The analogue gain of the sensor is `iso` / 43.24 | 0 to 691, 150 by default |
| `image_gain` | `{"analog": gain}`: the analogue gain itself, instead of `iso` | 0 to 16 |
| `white_balance` | `"off"` for fixed gains, `"auto"` for automatic white balance | Use `"off"` for data you want to compare |
| `white_balance_gain` | `{"red": r, "blue": b}`: the gains multiplied by 100. `199` means a gain of 1.99 | 0 to 3200 |

```json
{
  "action": "settings",
  "settings": {
    "shutter_speed": 125,
    "iso": 150,
    "white_balance": "off",
    "white_balance_gain": { "red": 199, "blue": 165 }
  }
}
```

The `settings` command gets no answer on `status/imager`. A command with a wrong value, or without the `settings` field, changes nothing: the reason is only written in the log of the controller.

[Camera settings](../functionalities/camera-settings.md) explains what these settings do to the image.

### Take one image

| Action | Parameters | Effect |
| --- | --- | --- |
| `capture` | `jpeg`: `false` to skip the JPEG, optional<br>`dng`: `true` to also save the raw image, optional | Saves one image in `/home/pi/data/captures/`, named after the UTC date and time |

The answer on `status/imager` gives the paths, `null` for a file that was not asked:

```json
{ "action": "capture", "jpeg": "/home/pi/data/captures/2026-05-12_09-30-00-123456.jpg", "dng": null }
```

### Run an acquisition

An acquisition takes two commands: `update_config` gives the metadata, then `image` starts the imaging.

| Action | Parameters | Effect |
| --- | --- | --- |
| `update_config` | `config`: the metadata of the acquisition, as an object | Stores the metadata for the next acquisition |
| `image` | `nb_frame`: number of images<br>`sleep`: wait after each pumping, in seconds<br>`volume`: volume pumped between two images, in mL<br>`pump_direction`: `"FORWARD"` or `"BACKWARD"`<br>`pump_flowrate`: mL/min, optional, 2 by default | Starts the acquisition. For each image: pump, wait, take the image. See [Sample imaging](../functionalities/sample-imaging.md) |
| `pause` | | Pauses the acquisition after the current image |
| `resume` | | Resumes a paused acquisition |
| `stop` | | Stops the acquisition. The images already taken are kept |

The imager needs these three fields. They give the folder of the acquisition: `/home/pi/data/img/<object_date>/<sample_id>/<acq_id>/`, with spaces replaced by `_`.

| Field of `config` | Content |
| --- | --- |
| `object_date` | Date of the sampling, for example `"2026-05-12"` |
| `sample_id` | Name of the sample |
| `acq_id` | Name of the acquisition. It must be new for this sample: an existing folder is refused |

To segment the acquisition later, also give:

- `sample_project`, the name of the project. The segmenter always reads it: without it, the segmentation of this acquisition fails with the status `An exception was raised during the segmentation`.
- `process_pixel`, the size of a pixel in µm, so that the segmenter measures in µm.

All the fields you give are saved as they are in `metadata.json`. The segmenter keeps only the fields whose name starts with `acq`, `sample`, `object`, `process` or `calibration`: these end up as columns of the [EcoTaxa file](exported-metadata.md), the others are left out. The dashboard sends the fields of its Metadata and Acquisition pages.

```json
{
  "action": "update_config",
  "config": {
    "object_date": "2026-05-12",
    "sample_id": "Station 4",
    "acq_id": "net_1",
    "sample_project": "Bay survey",
    "sample_operator": "Jane",
    "process_pixel": 0.75
  }
}
```

```json
{ "action": "image", "nb_frame": 100, "sleep": 0.5, "volume": 0.006, "pump_direction": "FORWARD", "pump_flowrate": 3 }
```

| Status | Meaning |
| --- | --- |
| `{"status": "Config updated"}` | The metadata is stored |
| `{"status": "Configuration message error"}` | The `config` field is missing |
| `{"status": "Busy"}` | `update_config` was sent during an acquisition |
| `{"status": "Started"}` | The acquisition starts |
| `{"status": "Image 3/100 saved to 2026-05-12_09-30-02-123456.jpg"}` | One image was saved |
| `{"type": "progress", "path": "/home/pi/data/img/…/2026-05-12_09-30-02-123456.jpg", "current": 3, "total": 100}` | The same, for a program |
| `{"status": "Paused"}`, `{"status": "Resumed"}` | Answer to `pause` and `resume` |
| `{"status": "Done", "path": "/home/pi/data/img/2026-05-12/Station_4/net_1"}` | All the images are taken. `path` is the folder of the acquisition |
| `{"status": "Interrupted"}` | The acquisition was stopped by `stop` |
| `{"status":"Image 3/100 WAS NOT CAPTURED! STOPPING THE PROCESS!"}}` | The file of an image is missing after its capture. The acquisition stops there, without `Done`. This message ends with two `}`: it is not valid JSON, so read it as text |
| `{"status": "Error"}` | A parameter of `image` is missing or wrong |
| `{"status": "Configuration update error: Chosen id are already in use!"}` | This sample already has an acquisition with this `acq_id` |
| `{"status": "Configuration update error: object_date is missing!"}` | The metadata has no `object_date` |

The imager adds these fields to the metadata, then writes everything in `metadata.json`, in the folder of the acquisition, when the acquisition ends:

| Field | Content |
| --- | --- |
| `acq_local_datetime` | Start of the acquisition, at the clock of the PlanktoScope |
| `acq_camera_resolution` | Size of the images, for example `4056x3040` |
| `acq_camera_iso`, `acq_camera_shutter_speed` | Camera settings |
| `acq_uuid`, `sample_uuid` | Random identifiers |
| `acq_instrument_serial_number` | Serial number of the machine, when it has one |
| `acq_nb_frame` | Number of images really taken |
| `interrupted` | `true` when the acquisition was stopped before its end |

During an acquisition, the imager drives the pump itself with the [pump](#pump) commands. Do not send pump commands at the same time.

## Segmenter

Topic `segmenter/segment`. Status on `status/segmenter`.

| Action | Parameters | Effect |
| --- | --- | --- |
| `segment` | `path`: list of folders, required<br>`settings`: object, required, see below | Segments the acquisitions found in these folders |
| `stop` | | Stops the segmentation after the current image |

!!! warning

    Give `path` and `settings` in every `segment` command. `path` is always a list, even for one folder. `settings` can be empty (`{}`) to use the defaults. Without `settings`, the segmenter answers `Started`, then fails and never sends `Done`. Without `path`, it walks through the whole disk of the PlanktoScope.

| Field of `settings` | Default | Effect |
| --- | --- | --- |
| `process_min_ESD` | `20` | Smallest object kept: equivalent diameter, in µm |
| `force` | `false` | Segment again the acquisitions that are already segmented |
| `recursive` | `true` | Also look in the sub-folders of `path` |
| `ecotaxa` | `true` | Write the EcoTaxa zip |
| `keep` | `true` | Keep the control images of each step, in the `clean` folder |
| `remove_previous_mask` | `false` | Ignore what was at the same place in the previous image: it removes objects stuck on the glass |
| `process_id` | | Name of this processing, written in the EcoTaxa file |

```json
{
  "action": "segment",
  "path": ["/home/pi/data/img/2026-05-12/Station_4/net_1"],
  "settings": { "process_min_ESD": 20, "force": true, "recursive": false }
}
```

| Status | Meaning |
| --- | --- |
| `{"status": "Ready"}` | The segmenter has started and waits for a command |
| `{"status": "Started"}` | A segmentation starts |
| `{"status": "Calculating flat"}` | The background image is being computed |
| `{"status": "Segmenting image 2026-05-12_09-30-02-123456.jpg, image 3/100"}` | One image is being segmented |
| `{"status": "Done"}` | Everything asked is segmented |
| `{"status": "Interrupted"}` | The segmentation was stopped by `stop` |
| `{"status": "An exception was raised during the segmentation: …."}` | The segmentation failed. The text gives the reason |
| `{"status": "Dead"}` | The segmenter stops |

Two more topics follow the objects as they are found:

| Topic | Message |
| --- | --- |
| `status/segmenter/object_id` | `{"object_id": "112"}`: number of the object in the acquisition. It keeps counting from one image to the next |
| `status/segmenter/metric` | `{"name": "2026-05-12_09-30-02-123456_3", "metadata": {…}}`: the name of the object (its image, then its number in this image, from 0) and its measurements, as in [Image segmentation](../functionalities/segmentation.md#measurements). It also has `contour`, the outline of the object: a text that holds a JSON list of `[x, y]` points, in pixels of the raw image |

[Image segmentation](../functionalities/segmentation.md) explains what the segmenter does and where it writes its results.

## Topics used by the web pages

The backend answers on these topics, in the request-response way. The web pages of the PlanktoScope use them. They are listed for information and may change between versions.

Commands, with their answer on the response topic. The answer is `{"result": …}`, or `{"error": {"message": …}}` if the command failed. A command with nothing to say answers `{}`. After an error, a second answer, `{}`, can follow: ignore it. A message that is not valid JSON is answered with the text alone, `{"error": "…"}`.

| Topic | Payload | Effect and answer |
| --- | --- | --- |
| `software-updater` | | Reserved for the **Update your PlanktoScope** page |
| `led-operating-time` | `{"action": "get"}` | Answers with the time the LED has been on, in seconds |
| | `{"action": "increment", "seconds": …}`, `{"action": "reset"}` | Used by the light program and for a new LED |
| `config/wifis/scan` | | Looks for Wi-Fi networks |
| `config/wifis/connect` | `{"path": …}` | Meant to join a Wi-Fi network. Not ready for use: see [Connect](../../../operation/connect.md#what-is-not-possible-yet) |
| `factory/init`, `factory/update` | | Reserved for the setup of a new machine. Do not use them on a PlanktoScope that works |

Messages the PlanktoScope publishes:

| Topic | Message | Retained |
| --- | --- | --- |
| `software-updater/status` | `{"Operation": …, "LastError": …, "Progress": …}` | Yes |
| `software-updater/update-available` | A list: `true` or `false`, then the description of the update | Yes |
| `status/led-operating-time` | `{"seconds": …}` | Yes |
| `config/wifis` | The Wi-Fi networks seen by the PlanktoScope | Yes |
| `setup/ready` | `{}`, when the first-start questions are answered | No |
