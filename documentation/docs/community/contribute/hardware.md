# Hardware development

The hardware of the PlanktoScope is open. Its design files are in the repository, for anyone to study and improve.

## Where the files are

The design files of the v2.1, v2.5 and v2.6 are in the [`hardware` folder](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware) of the repository, at the tag `software/v2025.0.0`:

| Folder | Content |
| --- | --- |
| [`v2.1/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.1) | Laser-cut case: cutting files (`.svg`, `.dxf`) and Autodesk Fusion source (`.f3z`) |
| [`v2.5/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.5) | Parts list, CNC-milled case: cutting file (`.dxf`) and Autodesk Fusion source (`.f3z`) |
| [`v2.6/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.6) | Parts list |

The Autodesk Eagle sources of the PlanktoScope HAT of the v2.5 (`.sch`, `.brd`) stay in the `v2.5/` folder. Those of the HAT 1.3 are not in the repository.

How to make and assemble each version is in the [Hardware](../../setup/hardware/index.md) section.

## Tools

- The case is designed with [Autodesk Fusion](https://www.autodesk.com/products/fusion-360/overview).
- The PlanktoScope HAT is designed with Autodesk Eagle. Its pins and addresses are in [PlanktoScope HAT](../../reference/hardware/hat.md). To get a board, [buy it assembled in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168).

## Propose a change

1. Describe the problem or the idea in an [issue](https://github.com/fairscope/PlanktoScope/issues), with photos or drawings.
2. Discuss it on the [PlanktoScope Slack](https://www.planktoscope.org/join): others may have solved it already.
3. Share your modified files in the issue.

The hardware files are under the [CERN-OHL-S-2.0 license](../license.md): if you distribute a modified design, you publish its sources under the same license.
