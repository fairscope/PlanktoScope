# How the software is organised

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    - Inside the PlanktoScope is a Raspberry Pi, a computer the size of a bank card. It runs **PlanktoScope OS**, which is Raspberry Pi OS plus the programs listed here.
    - You use it from a web browser, at `http://192.168.4.1`. A web server on the machine sends each address to the right program.
    - The programs talk to each other with **MQTT** messages. You can send the same messages from your own program, as the [MQTT API](interfaces/mqtt.md) explains.
    - Your data is in `/home/pi/data`, and a software update leaves it there.

This page describes PlanktoScope OS v2026.0.

## The parts

![The browser talks to the web server, which sends each address to the dashboard, the other pages, the backend or the file browser. They exchange messages with the hardware controller and the segmenter through the MQTT broker. The images and the objects are kept in the data folder.](images/architecture.webp)

| Part | What it does |
| --- | --- |
| **Web server** | Receives every request from the browser and sends it to the right program ([Caddy](https://caddyserver.com/)) |
| **Dashboard** | The pages you use to image a sample: Preview, Metadata, Acquisition, Segmentation, Validation. Built with [Node-RED](https://nodered.org/) and [FlowFuse Dashboard](https://dashboard.flowfuse.com/) |
| **Other pages** | Software update, bookmarks, live video and a few tools. Built with [SolidJS](https://www.solidjs.com/) |
| **Backend** | Software update, Wi-Fi, first-start setup and still capture, for the web pages |
| **Hardware controller** | Drives the pump, the focus, the light and the camera, and runs the acquisitions. One program per device, in Python |
| **Segmenter** | Finds and measures the objects in the images, and writes the EcoTaxa file. In Python |
| **MQTT broker** | Carries the messages between all the parts ([Mosquitto](https://mosquitto.org/)) |
| **Video server** | Sends the live image of the camera to the browser ([MediaMTX](https://mediamtx.org/)) |
| **File browser** | Lets you browse and download the data folder ([File Browser](https://filebrowser.org/)) |
| **System administration** | Logs, terminal and system state in the browser ([Cockpit](https://cockpit-project.org/)) |
| **Updater** | Installs a new version of the whole system on a second partition ([RAUC](https://rauc.io/)) |

??? info "Source folder, service and port of each part"

    | Part | Source folder | Service | Port |
    | --- | --- | --- | --- |
    | Web server | `os/caddy/` | `caddy` | 80 |
    | Dashboard | `node-red/`, flows in [fairscope/dashboard](https://github.com/fairscope/dashboard) | `nodered` | 1880 |
    | Other pages | `frontend/` | Files served by the web server | 80 |
    | Backend | `backend/`, `lib/` | `planktoscope-org.backend` | 4000 |
    | Hardware controller | `controller/` | `planktoscope-org.controller.pump`, `.focus`, `.light`, `.imager`, `.bubbler`, `.display` |  |
    | Segmenter | `segmenter/` | `planktoscope-org.segmenter` |  |
    | MQTT broker | `os/mosquitto/` | `mosquitto` | 1883 (MQTT), 9001 (MQTT over WebSocket) |
    | Video server | `os/mediamtx/` | `mediamtx` | 8554 (RTSP, on the machine only), 8889 (WebRTC) |
    | File browser | `os/filebrowser/` | `filebrowser` | 8080 |
    | System administration | `os/cockpit/` | `cockpit.socket` | 9090 |
    | Updater | `os/rauc/` | `rauc` |  |

The software is installed in `/opt/PlanktoScope`.

## Web addresses

Everything is on port 80. These addresses come after `192.168.4.1`, or after the one you use (see [Connect](../../operation/connect.md)).

| Address | Goes to |
| --- | --- |
| `/` | The dashboard: redirects to `/ps/node-red-v2/dashboard`, or to its Setup page at the first start |
| `/ps/node-red-v2/dashboard/` | The dashboard. `/dashboard` redirects here |
| `/ps/node-red-v2/dashboard/calibration` | The Calibration page of the dashboard, which is not in the menu |
| `/update` | Software update |
| `/ps/node-red-v2/dashboard/setup` | The first-start page: region and time zone |
| `/factory` | Hardware version. Only for a [reinstallation](../../setup/software/standard-install.md#2-set-the-hardware-version) |
| `/bookmarks` | Links to all the tools below |
| `/ps/data/browse/` | File browser on `/home/pi/data` |
| `/api/files/…` | Direct download of one file of `/home/pi/data`, by its path under that folder |
| `/api/…` | Backend |
| `/admin/ps/node-red-v2/` | Node-RED flow editor, to read and change the dashboard |
| `/admin/cockpit/` | Cockpit. Logs are at `/admin/cockpit/system/logs`, a terminal at `/admin/cockpit/system/terminal` |
| `/ecotaxa…` | Relay to `https://ecotaxa.obs-vlfr.fr`, used by the dashboard |

!!! warning

    Only Cockpit asks you to log in, and the login is the same on every PlanktoScope. Anyone on the same network as the PlanktoScope can use it, read its data and change its dashboard, so connect it only to networks you trust.

## Files

| Path | Content | Kept by a software update |
| --- | --- | --- |
| `/home/pi/data/img/` | Acquisitions: raw images and their metadata, one folder per acquisition | Yes |
| `/home/pi/data/objects/` | Objects found by the segmenter: one image per object, and the table of their measurements | Yes |
| `/home/pi/data/clean/` | Working images of the segmenter: background, corrected images, masks | Yes |
| `/home/pi/data/export/ecotaxa/` | One zip per segmented acquisition, ready for EcoTaxa | Yes |
| `/home/pi/data/captures/` | Still images taken outside an acquisition | Yes |
| `/home/pi/PlanktoScope/hardware.json` | Description of the hardware of this machine: version of the HAT, pump calibration, focus steps, speed limits, default white-balance gains | Yes |
| `/home/pi/PlanktoScope/config.json` | Hardware version, first-start answers | Yes, but the region and the time zone are set in the system, and are [to choose again](../../operation/software-upgrades.md#after-an-update) |
| `/home/pi/PlanktoScope/calibration.json` | Default size of a pixel for each magnification | Yes |
| `/opt/PlanktoScope/node-red/context/` | Memory of the dashboard: colour gains, light, pixel size, last values typed | No: each copy of the system has its own |
| `/opt/PlanktoScope/` | The software | Replaced |

The folders under `/home/pi/data/` are detailed in [Get your data out](../../operation/your-data.md#where-the-data-are).

The storage is split in partitions: two copies of the system (`A` and `B`, 10 GB each) and one data partition that takes the rest of the disk and holds `/home`. An update writes the new system on the copy that is not running, then restarts on it. This is why `/home` is kept. See [Update or reset the software](../../operation/software-upgrades.md).

## Network

| Setting | Value |
| --- | --- |
| Wi-Fi network made by the PlanktoScope | `PlanktoScope {machine-name}`, password `copepode`, 5 GHz |
| Address on its own Wi-Fi | `192.168.4.1` |
| Host name | `planktoscope-{machine-name}`, also reachable as `planktoscope-{machine-name}.local` on most networks |
| Ethernet | Address given by your network (DHCP) |

The machine name is made of words, for example `sponge-bob`. It is derived from the serial number of the Raspberry Pi, so it never changes.

## Log in to the system

| | |
| --- | --- |
| User | `pi` |
| Password | `copepode` |
| SSH | `ssh pi@192.168.4.1` |
| Terminal in the browser | `http://192.168.4.1/admin/cockpit/system/terminal` |

Read the log of a part with `journalctl -u`, followed by the name of its service. For example, for the segmenter:

```sh
journalctl -u planktoscope-org.segmenter -f
```

## Next

- Send commands from your own program: [MQTT API](interfaces/mqtt.md).
- Work on the code: [Contribute](../../community/contribute/index.md) and [Developer tips](../../community/contribute/tips-and-tricks.md).
