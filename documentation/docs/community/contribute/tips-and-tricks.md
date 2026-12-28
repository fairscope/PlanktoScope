# Tips and tricks

This page provides useful snippets and how-tos while developing software for the PlanktoScope.

!!! warning

    This document is meant for PlanktoScope developers. Proceed with care.

See also [How the software is organised](../../reference/software/architecture.md), the [MQTT API](../../reference/software/interfaces/mqtt.md) and the [Release process](../../reference/software/release-process.md).

## Building the OS

You will have to flash the Raspberry Pi OS Lite image named in [`os/RPIOS.env`](https://github.com/fairscope/PlanktoScope/blob/main/os/RPIOS.env).
`RPIOS_URL` is its download link and `RPIOS_SHA256` its checksum.
Check the checksum of the file you downloaded: `sha256sum` on Linux, `shasum -a 256` on macOS.

⚠️ No other version is supported. ⚠️

* For PlanktoScope v2.6 flash to SDCard
* For PlanktoScope v3.0 flash to SSD (from SDCard or with USB NVME adapter)

You can use `Raspberry Pi Imager` (v2) -> `OS` -> `Use custom`

1. Wait for the image to be written
2. Re-insert the SDCard
3. Open the `bootfs` partition
4. Replace the content of the file `user-data` with [this](https://github.com/fairscope/PlanktoScope/blob/main/os/image/user-data.yaml)

Then boot into Raspberry Pi OS and type the following commands using SSH

```sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/FairScope/PlanktoScope/HEAD/os/setup.sh)"
# After the script ran successfully
sudo reboot
```

After the PlanktoScope has rebooted you can open its URL in your browser.

PlanktoScope OS is ready.

## Updating the OS

!!! warning

    `just update` and `just developer-mode` need a system built from source, as in [Building the OS](#building-the-os).
    A released PlanktoScope OS image has neither `just` nor the git history of `/opt/PlanktoScope`: both are removed when the image is made.
    To update a released image, see [Update or reset the software](../../operation/software-upgrades.md). To develop on one, set up the [development environment](#development-environment) first: it installs `just` and clones the code again.

On a system built from source, type the following commands

```sh
cd /opt/PlanktoScope
just update
# After the script ran successfully
sudo reboot
```

PlanktoScope OS is updated.

`just update` does not replace the settings.
They are read from `/home/pi/PlanktoScope/`, among them `config.json`, `hardware.json` and `calibration.json`.
Their defaults are in `/opt/PlanktoScope/default-configs/`: `v2.6.config.json` and `v2.6.hardware.json` for the v2.6, `v3.0.config.json` and `v3.0.hardware.json` for the v3.0, and `calibration.json`.
When the hardware version is set on the Factory page, the defaults of that version are copied over `config.json` and `hardware.json`.
That copy never replaces an existing `calibration.json`.
It can replace every value set in the two other files: keep a copy of them before you set the hardware version again.

To copy the defaults by hand, for example for a v3.0:

```sh
cp /opt/PlanktoScope/default-configs/v3.0.config.json /home/pi/PlanktoScope/config.json
cp /opt/PlanktoScope/default-configs/v3.0.hardware.json /home/pi/PlanktoScope/hardware.json
```

A copy by hand replaces the whole file: every value set in it is lost, the pump calibration in `hardware.json` included.

## Graphical UI

To install the graphical desktop similar to what you find on the desktop edition of Raspberry Pi OS proceed as following:

<!--https://www.raspberrypi.com/news/trixie-the-new-version-of-raspberry-pi-os/ -->

```sh
sudo apt install rpd-wayland-core rpd-theme rpd-preferences rpd-applications rpd-utilities rpd-developer rpd-graphics rpd-wayland-extras
# Change the boot option
sudo raspi-config # System Options -> Boot -> Desktop GUI
sudo reboot
```

## Development Environment

To setup the recommended development environment, run the following commands.

Make sure to replace `$planktoscope` with your PlanktoScope hostname, eg. `planktoscope-sponge-bob`

<details>
    <summary>On your computer</summary>

```sh
# Create an SSH key for your PlanktoScopes (once)
ssh-keygen -t ed25519 -C "pi@planktoscope" -f ~/.ssh/planktoscope
# Make the SSH key accepted by the PlanktoScope (once per PlanktoScope)
ssh-copy-id -i ~/.ssh/planktoscope.pub pi@$planktoscope
# Add your default keys, for example your GitHub key, to your SSH agent
ssh-add -k
```

```sh
# Add the following to ~/.ssh/config
Host planktoscope-* raspberrypi* 192.168.4.1
  # https://docs.github.com/en/authentication/connecting-to-github-with-ssh/using-ssh-agent-forwarding
  ForwardAgent yes
  User pi
  ServerAliveInterval 120
  IdentityFile ~/.ssh/planktoscope
  StrictHostKeyChecking no
  UserKnownHostsFile /dev/null
```

</details>

!!! warning

    In `~/.ssh/config`, `StrictHostKeyChecking no` and `UserKnownHostsFile /dev/null` turn off the check of the PlanktoScope's identity.
    SSH will not warn you if another machine answers in its place.
    That machine would receive what you type, and with `ForwardAgent yes` it could use the keys in your SSH agent, your GitHub key included, while you are connected.
    The two lines are there because a PlanktoScope gets new host keys each time it is flashed, and many PlanktoScopes share the names `raspberrypi` and `192.168.4.1`.
    On a network you do not trust, remove them.
    SSH then asks you to accept each PlanktoScope once, and refuses to connect if its identity changes.
    After you flash a PlanktoScope again, or reach another one at the same name or address, forget the old identity with `ssh-keygen -R <name or address>`.

You can now SSH into your PlanktoScope without username / password (using `ssh $planktoscope`).

<details>
    <summary>On the PlanktoScope</summary>

```sh
# A released image does not have just
sudo apt update
sudo apt install -y git just
sudo rm -rf /opt/PlanktoScope
cd /data/tmp
git clone --recursive git@github.com:fairscope/PlanktoScope.git
sudo mv PlanktoScope /opt/PlanktoScope
cd /opt/PlanktoScope
sudo chown -R pi:pi .
git status
just
just developer-mode
```

</details>

We recommend developing directly from the PlanktoScope using [Visual Studio Code and the Remote - SSH extension](https://code.visualstudio.com/docs/remote/ssh) or [Zed - Remote Development](https://zed.dev/docs/remote-development). Use `$planktoscope` as the host to connect to and open the `/opt/PlanktoScope` directory.

## Connect to router

The supported way to connect the PlanktoScope to a router is with an Ethernet cable.
If that is not possible you may try the following:

```sh
nmcli connection down wlan0-hotspot
nmcli device wifi list
nmcli device wifi connect "<SSID>" --ask
```

Your PlanktoScope should be accessible via its hostname which you can retrieve from the PlanktoScope with `hostnamectl`

You can then ssh into it with `ssh://pi@planktoscope-sponge-bob`

And access the UI with http://planktoscope-sponge-bob/

If that doesn't work, type `nmap -sn 192.168.1.0/24` from your computer to find the PlanktoScope hostname and/or ip address.

## Serial console

The serial console shows the messages of the system while it starts, then a login.
Connect a USB serial cable from your computer to the Raspberry Pi inside the PlanktoScope.

!!! warning

    Use a cable with 3.3 V signals: 5 V signals can damage the Raspberry Pi.
    Unplug the power of the PlanktoScope before you connect the cable.

| PlanktoScope | Where to connect | Cable |
| --- | --- | --- |
| v3.0 (Raspberry Pi 5) | The 3-pin connector marked `UART`, between the two micro HDMI ports | [Raspberry Pi Debug Probe](https://www.raspberrypi.com/products/debug-probe/): its `U` port, with the cable that has a 3-pin plug at both ends |
| v2.6 (Raspberry Pi 4), software newer than v2026.0.1 | The 40-pin header: pin 6 is the ground, pin 8 sends (GPIO14), pin 10 receives (GPIO15) | USB to TTL serial cable, 3.3 V: ground on pin 6, RX on pin 8, TX on pin 10. Leave its power wire, often red, unconnected |

On a v2.6, the HAT covers the 40-pin header.
Take the HAT off, and power the Raspberry Pi through its USB-C port: the 12 V power input is on the HAT.

1. Find the name of the serial port on your computer: `ls /dev/ttyACM* /dev/ttyUSB*` on Linux, `ls /dev/cu.usb*` on macOS, the Device Manager on Windows.
2. Open it at 115200 baud. On Linux and macOS, use `screen`, with the name you found. On Windows, use [PuTTY](https://www.chiark.greenend.org.uk/~sgtatham/putty/) with the connection type **Serial**.

    ```sh
    screen /dev/ttyACM0 115200
    ```

3. Power the PlanktoScope. The messages of the system appear.
4. Press Enter, and log in with the same user and password as with SSH.

To leave `screen`, press Ctrl+A, then K, then Y.

## Offline access

When network is not available you have several options for debugging

- Plug-in a keyboard and display (needs micro HDMI adapter)
- [Connect a serial cable](#serial-console) (no need for network, keyboard or display)
- Use [NanoKVM USB](https://wiki.sipeed.com/hardware/en/kvm/NanoKVM_USB/introduction.html) (no need for network)
- Use [JetKVM](https://jetkvm.com/) (local network needed)

## Backup and Restore SD Card

See [Back up the SD card](../../operation/clone-sd.md).
It gives the commands to make a copy, on macOS and on Linux. To restore a copy, write it to a card with Raspberry Pi Imager, as that page explains.

## Working with GPIOs on the CLI

The PlanktoScope OS has the `gpiod` tools: `gpioinfo`, `gpioget`, `gpioset` and `gpiomon`.
`gpioinfo` lists the GPIO lines and their use.
See the [libgpiod documentation](https://git.kernel.org/pub/scm/libs/libgpiod/libgpiod.git/about/).

## Documentation quick setup

This is a quick setup guide. See also

- [documentation README](https://github.com/fairscope/PlanktoScope/blob/main/documentation/README.md)
- [Improve the documentation](./index.md#improve-the-documentation)

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then the dependencies:

```shell
cd documentation
uv sync
```

??? info "On Windows"

    Start by [installing WSL (Ubuntu)](https://learn.microsoft.com/en-us/windows/wsl/install#install-wsl-command)

    Because of a small incompatibility between Windows and Linux; we recommend cloning the repo "in WSL" but if you prefer keeping your git clone "in Windows", here are other options:

    - [Git line endings](https://learn.microsoft.com/en-us/windows/wsl/tutorials/wsl-git#git-line-endings)
    - [Visual Studio Code WSL extension](https://code.visualstudio.com/docs/remote/wsl)

    Then follow the steps above in Ubuntu.

Run live previewer:

```sh
cd documentation
uv run poe preview
```

Visit [`http://localhost:8000`](http://localhost:8000) to see local changes.
