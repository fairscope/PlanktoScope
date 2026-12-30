# Changelog

The first PlanktoScope was a stack of triangular layers, held together by magnets. Since then, each version has fixed problems of the one before and improved its images.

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

New optics took the place of those of the v2.5, so that the PlanktoScope gives better images.

FairScope still sells it, ready to use or [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts, [throughout 2027](https://www.fairscope.com/planktoscope-v2-6), and will keep providing support and spare parts after that.

## v2.5

![PlanktoScope v2.5](../../setup/images/models/v25.webp){ width="320" }

This is the first PlanktoScope that FairScope sold. The inventor of the PlanktoScope had started this small company so that people could get one more easily.
The v2.5 differs little from the v2.4, and keeps all the changes made in the versions before it, among them the glass flow cell and an electronics board of its own, the PlanktoScope HAT.
The parts of its structure are milled by a CNC machine instead of being cut with a laser.

## Prototypes between v2.1 and v2.5

Only the team that developed the PlanktoScope used the versions v2.2, v2.3 and v2.4.

### v2.4

A glass flow cell replaced the ibidi u-Slide, which had caused various problems.

### v2.3

One board, designed for the PlanktoScope, replaced the Adafruit Stepper Motor HAT and the Yahboom RGB Cooling HAT, to make the instrument simpler to assemble. It also brought functions that solved problems of the v2.1.
This is why the PlanktoScope software needs a different configuration for this version and for the ones that follow.
The size of the structure changed a great deal too, again to solve problems of the v2.1.

### v2.2

A Waveshare Stepper Motor HAT replaced the one from Adafruit.

## v2.1

![PlanktoScope v2.1](../../setup/images/models/v21.webp){ width="320" }

This is the first version of the PlanktoScope that was released to the public, and one of the two described in the [initial paper](https://www.frontiersin.org/articles/10.3389/fmars.2022.949428/full).
Most of its parts are gathered in a single block, sturdier and simpler to assemble, with a structure designed to be cut with a laser.
All its electronics can be bought ready-made. An Adafruit Stepper Motor HAT drives the motors, and a Yahboom RGB Cooling HAT cools the Raspberry Pi.
The design had its flaws. To change the micro-SD card of the Raspberry Pi, for example, you have to take part of the PlanktoScope to pieces.

## v1.0

This is the first prototype of the PlanktoScope, and the other design described in the [initial paper](https://www.frontiersin.org/articles/10.3389/fmars.2022.949428/full). Each of its modules is a triangular layer, and the layers stack and hold together with magnets.

It was complicated to assemble, and the electronic connections between the modules were not reliable, so it was never released to the public.
