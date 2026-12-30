# Hardware development

The designs of the PlanktoScope v2.1 and v2.5 are open. Their files are in the repository, for anyone to study and improve. FairScope holds the copyright of the v3.0 design.

## Where the files are

The design files of the v2.1 and v2.5, and the parts list of the v2.6, are in the [`hardware` folder](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware) of the repository, at the tag `software/v2025.0.0`:

| Folder | Content |
| --- | --- |
| [`v2.1/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.1) | Laser-cut case: cutting files (`.svg`, `.dxf`) and Autodesk Fusion source (`.f3z`) |
| [`v2.5/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.5) | Parts list, CNC-milled case: cutting file (`.dxf`) and Autodesk Fusion source (`.f3z`) |
| [`v2.6/`](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware/v2.6) | Parts list |

The Autodesk Eagle sources of the PlanktoScope HAT of the v2.5 (`.sch`, `.brd`) stay in the `v2.5/` folder. Those of the HAT 1.3 are not in the repository.

How to make and assemble each version is in the [Hardware](../../setup/hardware/index.md) section.

## Where to get the parts of the v2.6

The folder of the v2.6 holds its parts list, not the files of its case. The main parts are in the FairScope shop:

| Part | In the shop |
| --- | --- |
| Case | [Bamboo plate set, with magnets and inserts](https://www.fairscope.com/shop/201-026-bamboo-plate-set-v2-6-with-magnets-and-inserts-170) |
| Electronics | [PlanktoScope HAT 1.3, assembled](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168), which also fits the v2.5 |
| Optics | [Camera and optics for 300 µm flow cells, assembled](https://www.fairscope.com/shop/201-004-camera-and-optics-for-300-%CE%BCm-flow-cells-v2-6-assembled-169) |
| All of them | [PlanktoScope v2.6, kit to assemble](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) |

## Tools

- The case is designed with [Autodesk Fusion](https://www.autodesk.com/products/fusion-360/overview).
- The PlanktoScope HAT is designed with Autodesk Eagle. Its pins and addresses are in [PlanktoScope HAT](../../reference/hardware/hat.md). To get a board, [buy it assembled in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168).

## Propose a change

1. Describe the problem or the idea in an [issue](https://github.com/fairscope/PlanktoScope/issues), with photos or drawings.
2. Discuss it on the [PlanktoScope Slack](https://www.fairscope.com/slack): others may have solved it already.
3. Share your modified files in the issue.

The hardware files are under the [CERN-OHL-S-2.0 license](../license.md): if you distribute a modified design, you publish its sources under the same license.
