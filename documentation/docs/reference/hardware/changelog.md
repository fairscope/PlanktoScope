# Changelog

Each version of the PlanktoScope fixed problems of the one before and improved its images.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![PlanktoScope v2.1](../../setup/images/models/v21.webp)
**[v2.1](#v21)**<br/>First public version, laser-cut
</div>
<div markdown>
![PlanktoScope v2.5](../../setup/images/models/v25.webp)
**[v2.5](#v25)**<br/>First one sold by FairScope, glass flow cell
</div>
<div markdown>
![PlanktoScope v2.6](../../setup/images/models/v26.webp)
**[v2.6](#v26)**<br/>New optics, better images
</div>
<div markdown>
![PlanktoScope v3.0](../../setup/images/models/v30.webp)
**[v3.0](#v30)**<br/>Current version, with a screen
</div>
</div>

| | v2.1 | v2.5 | v2.6 | v3.0 |
| --- | --- | --- | --- | --- |
| Computer | Raspberry Pi 4 | Raspberry Pi 4 | Raspberry Pi 4 | Raspberry Pi 5 |
| Electronics | Adafruit Stepper Motor HAT | PlanktoScope HAT | PlanktoScope HAT | PlanktoScope HAT v3 |
| Storage | micro-SD card | micro-SD card | micro-SD card | 256 GB SSD |
| Lenses (tube, objective) | 25 mm, 16 mm | 25 mm, 16 mm | 25 mm, 12 mm | Three optic lines |
| Screen | No | No | No | Yes |
| Newest software | v2025.0.0 | v2025.0.0 | v2025.0.0 | v2026.0.1 |

## v3.0

![PlanktoScope v3.0](../../setup/images/models/v30.webp){ width="320" }

This is the current version, sold assembled by FairScope since 2026.

- **Three optic lines**, for flow cells of 100, 300 and 500 µm. They clip on with magnets and cover organisms from 10 to 400 µm.
- **A screen** that shows the name of the PlanktoScope and the address to open.
- **A faster computer**: Raspberry Pi 5 with 8 GB of memory and a 256 GB SSD.
- **USB-C power**, which also works with a power bank, and a power button.
- **A clock** that keeps the time when the instrument is unplugged.
- **A built-in bubbler** that keeps the sample mixed.
- **Weight**: 930 g.

More on the [PlanktoScope v3.0 page](https://www.fairscope.com/planktoscope-v3), and in its [specifications](https://www.fairscope.com/docs/planktoscope-v3/specifications).

## v2.6

![PlanktoScope v2.6](../../setup/images/models/v26.webp){ width="320" }

It replaced the optical components of the v2.5 so that the PlanktoScope produces higher-quality images.

FairScope still sells it, ready to use or as main parts to assemble, [throughout 2027](https://www.fairscope.com/planktoscope-v2-6), and will keep providing support and spare parts after that.

## v2.5

![PlanktoScope v2.5](../../setup/images/models/v25.webp){ width="320" }

This was the first version of the PlanktoScope hardware made commercially available by FairScope, a small business started by the inventor of the PlanktoScope in order to make it easier for people to obtain PlanktoScopes.
It is a minor variation of the v2.4 hardware design and includes all of the changes made in previous hardware versions - including a custom-designed PCB HAT, a glass capillary flowcell.
The mechanical structure of this design uses CNC-milled parts rather than laser-cut parts.

## Prototypes between v2.1 and v2.5

The versions v2.2, v2.3 and v2.4 were only used by the PlanktoScope development team.

### v2.4

It replaced the ibidi u-Slide flowcell with a simpler flowcell design based on rectangular glass capillaries, in order to fix various issues with the ibidi flowcells and to make it possible for people to make their own flowcells.

### v2.3

It replaced the Adafruit Stepper Motor HAT and the Yahboom RGB Cooling HAT with a custom-designed PCB HAT, in order to simplify overall assembly and provide additional features which solved problems with the v2.1 hardware design.
As a result, a different configuration of the PlanktoScope software is required to control this version of the PlanktoScope hardware, as well as subsequent hardware versions.
This version also significantly changed the physical dimensions of the PlanktoScope's mechanical structure, in order to solve some problems with the v2.1 design.

### v2.2

It replaced the Adafruit Stepper Motor HAT with a Waveshare Stepper Motor HAT.

## v2.1

![PlanktoScope v2.1](../../setup/images/models/v21.webp){ width="320" }

This is the first version of the PlanktoScope hardware which was publicly released, and it is one of the two hardware designs described in the [initial paper](https://www.frontiersin.org/articles/10.3389/fmars.2022.949428/full) introducing the PlanktoScope.
It simplified the hardware's robustness and mechanical assembly by integrating most subsystems into a monolithic architecture whose structure uses laser-cut parts.
The electronic hardware components of this design are all available off-the-shelf, using an Adafruit Stepper Motor HAT to control various actuators and a Yahboom RGB Cooling HAT to cool the PlanktoScope's embedded Raspberry Pi computer.
The mechanical structure was designed for fabrication using a laser cutter.
This hardware version included some design flaws, such as providing no way to replace the Raspberry Pi's micro-SD card without partially disassembling the PlanktoScope.

## v1.0

This was the first prototype of the PlanktoScope, and it is one of the two hardware designs described in the [initial paper](https://www.frontiersin.org/articles/10.3389/fmars.2022.949428/full) introducing the PlanktoScope. Its mechanical structure featured a fully modular, stackable architecture consisting of triangular layers which coupled together with magnets.

This design was complicated to assemble, and it suffered from unreliable electronic communication between the modules, so it was never publicly released.
