# Tips and tricks

This page gathers the commands that help to develop the software of the PlanktoScope, from building its system to working on it from your computer.

!!! warning

    It is meant for developers. Flashing an image erases the whole card or SSD, and some of these commands replace the software or the settings of the PlanktoScope, so proceed with care.

See also [How the software is organised](../../reference/software/architecture.md), the [MQTT API](../../reference/software/interfaces/mqtt.md) and [How a release is made](../../reference/software/release-process.md).

## Building the OS

The PlanktoScope OS is built on Raspberry Pi OS Lite. Flash the image named in [`os/RPIOS.env`](https://github.com/fairscope/PlanktoScope/blob/main/os/RPIOS.env), as no other version is supported.
`RPIOS_URL` is its download link and `RPIOS_SHA256` its checksum.
Check the file you downloaded against this checksum, with `sha256sum` on Linux or `shasum -a 256` on macOS.

* For a PlanktoScope v2.6, flash the image to a micro-SD card.
* For a PlanktoScope v3.0, flash it to the SSD, from a micro-SD card or with a USB adapter for NVMe.

With `Raspberry Pi Imager` (v2), choose `OS`, then `Use custom`.

1. Wait for the image to be written.
2. Take the card out and put it back.
3. Open the `bootfs` partition.
4. Replace the content of the file `user-data` with [this one](https://github.com/fairscope/PlanktoScope/blob/main/os/image/user-data.yaml).

Then start Raspberry Pi OS, and type these commands over SSH:

```sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/FairScope/PlanktoScope/HEAD/os/setup.sh)"
# After the script ran successfully
sudo reboot
```

Once the PlanktoScope has rebooted, the PlanktoScope OS is ready, and you can open its address in your browser.

## Updating the OS

!!! warning

    `just update` and `just developer-mode` need a system built from source, as in [Building the OS](#building-the-os).
    A released PlanktoScope OS image has neither `just` nor the git history of `/opt/PlanktoScope`: both are removed when the image is made.
    To update a released image, see [Update or reset the software](../../operation/software-upgrades.md). To develop on one, set up the [development environment](#development-environment) first: it installs `just` and clones the code again.

On a system built from source, type these commands:

```sh
cd /opt/PlanktoScope
just update
# After the script ran successfully
sudo reboot
```

Once the PlanktoScope has rebooted, the PlanktoScope OS is updated.

`just update` does not replace the settings.
They are read from `/home/pi/PlanktoScope/`, among them `config.json`, `hardware.json` and `calibration.json`.
Their defaults are in `/opt/PlanktoScope/default-configs/`: `v2.6.config.json` and `v2.6.hardware.json` for the v2.6, `v3.0.config.json` and `v3.0.hardware.json` for the v3.0, and `calibration.json`.
When the hardware version is set on the Factory page, the defaults of that version are copied over `config.json` and `hardware.json`.
That copy never replaces an existing `calibration.json`.
It can replace every value set in the two other files, so keep a copy of them before you set the hardware version again.

To copy the defaults by hand, for example for a v3.0:

```sh
cp /opt/PlanktoScope/default-configs/v3.0.config.json /home/pi/PlanktoScope/config.json
cp /opt/PlanktoScope/default-configs/v3.0.hardware.json /home/pi/PlanktoScope/hardware.json
```

A copy by hand replaces the whole file, and every value set in it is lost, the pump calibration in `hardware.json` included.

## Graphical UI

The PlanktoScope OS has no desktop. To install one like that of the desktop edition of Raspberry Pi OS, type these commands:

<!--https://www.raspberrypi.com/news/trixie-the-new-version-of-raspberry-pi-os/ -->

```sh
sudo apt install rpd-wayland-core rpd-theme rpd-preferences rpd-applications rpd-utilities rpd-developer rpd-graphics rpd-wayland-extras
# Change the boot option
sudo raspi-config # System Options -> Boot -> Desktop GUI
sudo reboot
```

## Development Environment

These commands set up the development environment that we recommend.

Replace `$planktoscope` with the hostname of your PlanktoScope, for example `planktoscope-sponge-bob`.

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

You can now open a session on your PlanktoScope with `ssh $planktoscope`, without a user name or a password.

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

We recommend that you work directly on the PlanktoScope from the editor of your computer, with [Visual Studio Code and the Remote - SSH extension](https://code.visualstudio.com/docs/remote/ssh) or [Zed - Remote Development](https://zed.dev/docs/remote-development). Use `$planktoscope` as the host, and open the `/opt/PlanktoScope` directory.

## Connect to router

The supported way to connect the PlanktoScope to a router is an Ethernet cable.
If that is not possible, you can try to join the Wi-Fi of the router instead:

```sh
nmcli connection down wlan0-hotspot
nmcli device wifi list
nmcli device wifi connect "<SSID>" --ask
```

The PlanktoScope should then answer to its hostname, which `hostnamectl` gives when you type it on the PlanktoScope.

You can open a session with `ssh://pi@planktoscope-sponge-bob`, and the dashboard at http://planktoscope-sponge-bob/.

If that does not work, type `nmap -sn 192.168.1.0/24` on your computer to find the hostname or the IP address of the PlanktoScope.

## Offline access

Without a network, there are still several ways into the PlanktoScope:

- Plug in a keyboard and a screen (needs a micro HDMI adapter)
- [Connect a serial cable](https://www.jeffgeerling.com/blog/2021/attaching-raspberry-pis-serial-console-uart-debugging)
- Use [NanoKVM USB](https://wiki.sipeed.com/hardware/en/kvm/NanoKVM_USB/introduction.html) (no need for network)
- Use [JetKVM](https://jetkvm.com/) (local network needed)

## Backup and Restore SD Card

[Back up the SD card](../../operation/clone-sd.md) gives the commands to make a copy, on macOS and on Linux. To restore a copy, write it to a card with Raspberry Pi Imager, as that page explains.

## Working with GPIOs on the CLI

The PlanktoScope OS has the `gpiod` tools: `gpioinfo`, `gpioget`, `gpioset` and `gpiomon`.
`gpioinfo` lists the GPIO lines and their use.
See the [libgpiod documentation](https://git.kernel.org/pub/scm/libs/libgpiod/libgpiod.git/about/).

## Documentation quick setup

This is the short way to preview this documentation on your computer. See also:

- [documentation README](https://github.com/fairscope/PlanktoScope/blob/main/documentation/README.md)
- [Improve the documentation](./index.md#improve-the-documentation)

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then the dependencies:

```shell
cd documentation
uv sync
```

??? info "On Windows"

    Start by [installing WSL (Ubuntu)](https://learn.microsoft.com/en-us/windows/wsl/install#install-wsl-command)

    Windows and Linux do not end the lines of a file in the same way, so we recommend that you clone the repository "in WSL". If you prefer to keep your git clone "in Windows", here are other options:

    - [Git line endings](https://learn.microsoft.com/en-us/windows/wsl/tutorials/wsl-git#git-line-endings)
    - [Visual Studio Code WSL extension](https://code.visualstudio.com/docs/remote/wsl)

    Then follow the steps above in Ubuntu.

Run the live preview:

```sh
cd documentation
uv run poe preview
```

Open [`http://localhost:8000`](http://localhost:8000) to see your changes.
