# PlanktoScope v3.0: first start

This page takes you from the box to the dashboard of a new PlanktoScope v3.0, assembled by FairScope.

The [instruction manual of the PlanktoScope v3.0](https://drive.google.com/file/d/1YTnBJtODERfVRcOf14lAyNcZc3EGP7vj/view) is the reference for the hardware: it shows each part, with pictures. All FairScope manuals are listed on [fairscope.com/resource-links](https://www.fairscope.com/resource-links).

## What you need

- The PlanktoScope v3.0 and the parts that come with it, listed in the manual.
- A USB-C power supply that gives 5.1 V and 5 A (USB-C Power Delivery), such as the official Raspberry Pi 5 supply. A power bank that gives the same works too, for use in the field.
- A computer, tablet or phone with a web browser.

## Prepare the fluidic path

Before the first start, do the **Quick Setup** of the instruction manual: fit the flow cell and connect the fluidic line.

Your PlanktoScope comes with up to three optic lines. Each line is a set of three parts that go together: a flow cell, a flow cell holder and a sieve. Use the three parts of the same line, and choose the line for the size of the organisms you want to image:

| Optic line | Organisms | Flow cell | Sieve | Volume per image |
| --- | --- | --- | --- | --- |
| 100 | 10 to 85 µm | 100 µm | 85 µm | 0.34 µL |
| 300 | 50 to 200 µm | 300 µm | 200 µm | 2.12 µL |
| 500 | 100 to 400 µm | 500 µm | 400 µm | 11.05 µL |

## Switch on

1. Plug the USB-C power supply into the PlanktoScope.
2. Press the power button at the back.
3. Wait a minute or two. The screen shows the machine name of your PlanktoScope at the top (two words, for example `sponge-bob`) and the address to open at the bottom.

!!! note

    After each shutdown, the PlanktoScope stays off until you press the power button again, even if the power supply stays plugged in.

## Open the dashboard

Connect your device to the PlanktoScope, then open the address shown at the bottom of the screen in your web browser. [Connect to your PlanktoScope](../../../operation/connect.md) describes the three ways: the PlanktoScope's own Wi-Fi, a cable to a router, or a cable to your computer.

## Switch off

1. Shut the PlanktoScope down from the dashboard.
2. Wait until the screen shows `OFF`.
3. You can then unplug the power supply.

Do not unplug the power supply while the PlanktoScope is running: you could lose your last data.

## What differs from a PlanktoScope v2.6

| | v3.0 | v2.6 |
| --- | --- | --- |
| Power | USB-C, 5.1 V 5 A, power banks work | 12 V DC barrel jack |
| Computer | Raspberry Pi 5, 8 GB | Raspberry Pi 4 |
| Storage | Internal 256 GB SSD | microSD card |
| Screen | Shows the name, the address and the state | None |
| Clock | Kept by a battery when unplugged | Lost when unplugged |
| Optics | Three interchangeable optic lines (100, 300, 500) | One optical configuration |
| Power button | At the back, needed to start | None |

The full specifications are on [fairscope.com/planktoscope-v3](https://www.fairscope.com/planktoscope-v3).
