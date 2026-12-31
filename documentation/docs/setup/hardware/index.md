# PlanktoScope Hardware

A PlanktoScope is built in two stages. You first gather a kit of parts, then you assemble these parts into an instrument. This section of the documentation helps you with both.

If you do not have a kit yet, you can buy one or make it yourself.
Begin by choosing a version of the PlanktoScope, because each version has its own parts, and these parts make up your kit.
[FairScope](https://www.fairscope.com), the small company started by the inventor of the PlanktoScope, sells the v2.6 [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts. To gather them yourself, follow the [list of parts](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit).
Once you have chosen a version, follow its instructions to make your kit.

If you already have a kit, find out first which version of the PlanktoScope it is made for, because each version has its own assembly guide.

## Hardware versions

| Version | How to get it | Newest software for it | Guides |
| --- | --- | --- | --- |
| **v3.0** | Ready to use, from [FairScope](https://www.fairscope.com/planktoscope-v3). No kit and no build guide are published | v2026.0.1 | [Manual](https://www.fairscope.com/docs/planktoscope-v3) |
| **v2.6** | Ready to use or [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts, from [FairScope](https://www.fairscope.com/planktoscope-v2-6) | v2025.0.0 | [Parts](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit), [assembly](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-assembly) |
| **v2.5** | No longer sold. Make it yourself | v2025.0.0 | [Kit](v2.5/kit/index.md), [assembly](v2.5/assembly/index.md) |
| **v2.1** | No longer sold. Make it yourself. Its pump is no longer sold either: you must find another one | v2025.0.0 | [Kit](v2.1/kit/index.md), [assembly](v2.1/assembly/index.md) |

[Which software for which PlanktoScope](../index.md#which-software-for-which-planktoscope) gives the image file of each version, and [Hardware versions](../../reference/hardware/changelog.md) compares them.

### Hardware v2.1

This is the first version of the PlanktoScope that was released to the public.
Its structure is designed to be cut with a laser, and all its electronics can be bought ready-made.
An Adafruit Stepper Motor HAT drives the motors, and a Yahboom RGB Cooling HAT cools the Raspberry Pi 4, the small computer of the instrument.
The design has its flaws. To change the micro-SD card of the Raspberry Pi, for example, you have to take part of the PlanktoScope to pieces. The later versions have fixed these problems.

It is the only version so far that many independent makers have built for themselves. Its peristaltic pump is no longer sold, so anyone who makes a kit for this version has to find another pump to take its place.

### Hardware v2.5

The v2.5 was designed to solve many problems of the v2.1:

- A glass flow cell replaces the ibidi flow cell.

- A board designed for the PlanktoScope, the [PlanktoScope HAT](../../reference/hardware/hat.md), replaces the Adafruit Stepper Motor HAT.

- The two linear actuators that set the focus are sturdier.

- The peristaltic pump is more accurate, and it is on sale.

- The micro-SD card of the Raspberry Pi can be reached without taking the PlanktoScope to pieces.

The parts of its structure are milled by a CNC machine instead of being cut with a laser.

This documentation explains how to make a kit for this version, then how to assemble it.

### Choosing a version

To get a PlanktoScope ready to use, choose the v3.0. It is FairScope's current model, and it runs the newest release.

To build a PlanktoScope today, choose the v2.6, because its parts are on sale and FairScope still supports it. You do not need a CNC mill, since the plates of the case are [sold cut](https://www.fairscope.com/shop/201-026-bamboo-plate-set-v2-6-with-magnets-and-inserts-170).

The v2.5 needs a CNC mill, or a workshop that has one, and the PlanktoScope HAT, which you can [buy assembled in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). The v2.1 needs a laser cutter or a CNC mill.

## Building a PlanktoScope

If someone gave you a kit and you are not sure which version it is for, ask that person.

Then follow the guides of your version:

- For the v2.6, follow the [guides of the v2.6](https://www.fairscope.com/docs/planktoscope-v2-6) on fairscope.com.

- For the v2.5, the page [Hardware v2.5](./v2.5/index.md) leads to the instructions for making a kit, then for assembling it.

- For the v2.1, the page [Hardware v2.1](./v2.1/index.md) does the same.

## Next steps

Once your PlanktoScope is assembled, the [software setup guide](../software/standard-install.md) explains how to give it its software.
