# Hardware development

The hardware of the PlanktoScope is open: the case, the electronics and the parts list are published for anyone to build and improve.

## Where the files are

The design files of the v2.1, v2.5 and v2.6 are in the [`hardware` folder](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware) of the repository, at the tag `software/v2025.0.0`:

| Folder | Content |
| --- | --- |
| [`v2.1/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.1) | Laser-cut case (`.dxf`) |
| [`v2.5/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.5) | Parts list, CNC-milled case (`.dxf`), PlanktoScope HAT (gerbers, assembly files) |
| [`v2.6/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.6) | Parts list |

How to make and assemble each version is in the [Hardware](../../setup/hardware/index.md) section.

## Tools

- The case is designed with [Autodesk Fusion](https://www.autodesk.com/products/fusion-360/overview).
- The PlanktoScope HAT is designed with Autodesk Eagle. The board is described in [PlanktoScope HAT](../../reference/hardware/hat.md).

## Propose a change

1. Describe the problem or the idea in an [issue](https://github.com/fairscope/PlanktoScope/issues), with photos or drawings.
2. Discuss it on the [PlanktoScope Slack](https://www.planktoscope.org/join): others may have solved it already.
3. Share your modified files in the issue.

The hardware files are under the [CERN-OHL-S-2.0 license](../license.md): if you distribute a modified design, you publish its sources under the same license.
