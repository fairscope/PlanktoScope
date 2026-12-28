# PlanktoScope Hardware

This section of the PlanktoScope documentation will help you to build the hardware of a PlanktoScope. Our documentation splits this PlanktoScope production process into two phases: making a kit of parts, and assembling a PlanktoScope from that kit of parts.

If you do not already have a kit of parts, you will need to either purchase a kit or make a kit yourself.
You will need to choose a PlanktoScope hardware version and obtain the hardware components necessary for that hardware version; your assembly kit will consist of those components.
[FairScope](https://www.fairscope.com), a small business started by the inventor of the PlanktoScope, sells the v2.6 [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts. To gather them yourself, follow the [list of parts](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit).
Once you have selected a hardware version, you can proceed to our instructions for making your kit.

If you do already have a kit of parts, you can proceed to our instructions for assembling your kit into a PlanktoScope. However, you will first need to determine the PlanktoScope hardware version which your kit is made for, so that you can choose the correct assembly guide for your kit.

## Hardware versions

| Version | How to get it | Newest software for it | Guides |
| --- | --- | --- | --- |
| **v3.0** | Ready to use, from [FairScope](https://www.fairscope.com/planktoscope-v3). No kit and no build guide are published | v2026.0.1 | [Manual](https://www.fairscope.com/docs/planktoscope-v3) |
| **v2.6** | Ready to use or [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts, from [FairScope](https://www.fairscope.com/planktoscope-v2-6) | v2025.0.0 | [Parts](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit), [assembly](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-assembly) |
| **v2.5** | No longer sold. Make it yourself | v2025.0.0 | [Kit](v2.5/kit/index.md), [assembly](v2.5/assembly/index.md) |
| **v2.1** | No longer sold. Make it yourself. Its pump is no longer sold either: you must find another one | v2025.0.0 | [Kit](v2.1/kit/index.md), [assembly](v2.1/assembly/index.md) |

For the image file of each version, see [Which software for which PlanktoScope](../index.md#which-software-for-which-planktoscope). To compare the versions, see [Hardware versions](../../reference/hardware/changelog.md).

### Hardware v2.1

This was the first publicly released version of the PlanktoScope hardware. The electronic components of this design are all available from commercial off-the-shelf sources, using an Adafruit Stepper Motor HAT to control various actuators and a Yahboom RGB Cooling HAT to cool the PlanktoScope's embedded Raspberry Pi 4 computer. The mechanical structure was designed for fabrication using a laser cutter. This hardware version has some design flaws, such as providing no way to replace the Raspberry Pi's micro-SD card without partially disassembling the PlanktoScope; these problems have been fixed in later versions of the PlanktoScope hardware.

This version of the PlanktoScope hardware is the only version which has been widely replicated by independent makers so far. Note that this hardware design specifies a peristaltic pump which is no longer commercially available, so anyone making an assembly kit for this version will have to identify a different pump to use as a substitute.

### Hardware v2.5

This version includes many design improvements to solve various problems with the v2.1 hardware design, including:

- Replacing the ibidi flow cell with a glass flow cell.

- Replacing the Adafruit Stepper Motor HAT with a HAT designed specifically for the PlanktoScope (the [PlanktoScope HAT](../../reference/hardware/hat.md)).

- Replacing the linear actuators for sample focusing with a more mechanically robust pair of linear actuators.

- Replacing the peristaltic pump with a more accurate pump which is commercially available.

- Making the Raspberry Pi's micro-SD card accessible without requiring disassembly of the PlanktoScope.

The mechanical structure of this design uses CNC-milled parts rather than laser-cut parts.

Our documentation site provides manufacturing documentation to make assembly kits for this hardware version, and to assemble kits for this version into PlanktoScopes.

### Choosing a version

To get a PlanktoScope ready to use, choose the v3.0. It is FairScope's current model, and it runs the newest release.

To build a PlanktoScope today, choose the v2.6: its parts are on sale, and FairScope still supports it. You do not need a CNC mill: the plates of the case are [sold cut](https://www.fairscope.com/shop/201-026-bamboo-plate-set-v2-6-with-magnets-and-inserts-170).

The v2.5 needs a CNC mill, or a workshop that has one, and the PlanktoScope HAT. [Buy it assembled in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). The v2.1 needs a laser cutter or a CNC mill.

## Building a PlanktoScope

If you received a PlanktoScope hardware assembly kit from someone but you are not sure what hardware version the kit is for, you should check with the person who gave the kit to you.

Once you have figured out what hardware version of the PlanktoScope you will build, you can proceed to our version-specific hardware setup guides:

- If you are building a PlanktoScope with the v2.6 hardware, follow the [guides of the v2.6](https://www.fairscope.com/docs/planktoscope-v2-6) on fairscope.com.

- If you are building a PlanktoScope with the v2.5 hardware, please proceed to our page for [Hardware v2.5](./v2.5/index.md) to find instructions for making an assembly kit, as well as instructions for building a PlanktoScope from an assembly kit for v2.5 of the hardware.

- If you are building a PlanktoScope with the v2.1 hardware, please proceed to our page for [Hardware v2.1](./v2.1/index.md) to find instructions for making an assembly kit, as well as instructions for building a PlanktoScope from an assembly kit for v2.1 of the hardware.

## Next steps

After making an assembly kit (if necessary) and building a PlanktoScope from your assembly kit, you should proceed to our [software setup guide](../software/standard-install.md).
