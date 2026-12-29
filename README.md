<h1 align="center"><img src="documentation/docs/images/readme/banner.webp" alt="PlanktoScope. Plankton photographed with a PlanktoScope, with a scale bar" width="100%"></h1>

<p align="center">
  <a href="https://github.com/fairscope/PlanktoScope/releases/latest"><img src="https://img.shields.io/github/v/release/fairscope/PlanktoScope?label=release&color=076eca" alt="Latest release"></a>
  <a href="https://docs.planktoscope.community"><img src="https://img.shields.io/badge/docs-online-076eca" alt="Documentation"></a>
  <a href="LICENSE-GPL-3.0"><img src="https://img.shields.io/badge/software-GPL--3.0-076eca" alt="Software license: GPL-3.0"></a>
  <a href="https://doi.org/10.3389/fmars.2022.949428"><img src="https://img.shields.io/badge/doi-10.3389%2Ffmars.2022.949428-076eca" alt="DOI of the article"></a>
</p>

<p align="center">
  <a href="https://docs.planktoscope.community"><b>Documentation</b></a> ·
  <a href="https://www.fairscope.com/planktoscope"><b>How it works</b></a> ·
  <a href="#choose-your-planktoscope"><b>Get one</b></a> ·
  <a href="https://www.fairscope.com/forum/1"><b>Forum</b></a> ·
  <a href="https://www.fairscope.com/slack"><b>Slack</b></a>
</p>

The PlanktoScope is a microscope that photographs plankton in flowing water, then counts and measures it. This repository holds its open-source software. [FairScope](https://www.fairscope.com) designs the instrument, builds it in Morlaix, France, and maintains this project.

## From water to data

![1. Collect: the net keeps the plankton. 2. Sieve: the sieve stops the largest. 3. Photograph: one picture each time the water stops. 4. Export: a ZIP file with the pictures and a TSV table.](documentation/docs/images/readme/steps.webp)

Between steps 3 and 4, the PlanktoScope finds every organism in the pictures, cuts it out and measures it:

| The picture | Every organism is found | Each one is cut out |
| :---: | :---: | :---: |
| ![A picture of the water, with a copepod](documentation/docs/operation/images/first-acquisition/segment-1-image.webp) | ![The same picture, with a box around each organism](documentation/docs/operation/images/first-acquisition/segment-2-objects.webp) | ![Each organism, cut out](documentation/docs/operation/images/first-acquisition/segment-3-cutouts.webp) |

[Do your first acquisition](https://docs.planktoscope.community/operation/first-acquisition/) · [What is in the ZIP file](https://docs.planktoscope.community/reference/software/interfaces/exported-metadata/)

## Main functions

| <img src="documentation/docs/images/readme/function-live.svg" alt="" width="36" height="36"><br>See it live | <img src="documentation/docs/images/readme/function-calibrate.svg" alt="" width="36" height="36"><br>Calibrate | <img src="documentation/docs/images/readme/function-acquire.svg" alt="" width="36" height="36"><br>Photograph |
| :---: | :---: | :---: |
| Watch the sample in your browser, and set the focus, the light and the pump. | One button sets the light and the colours, so that your pictures can be compared. | The pump moves the water, stops, and the camera takes the picture, as many times as you ask. |
| <img src="documentation/docs/images/readme/function-measure.svg" alt="" width="36" height="36"><br>**Find and measure** | <img src="documentation/docs/images/readme/function-quality.svg" alt="" width="36" height="36"><br>**Check the quality** | <img src="documentation/docs/images/readme/function-export.svg" alt="" width="36" height="36"><br>**Export** |
| Each organism is cut out and measured: size, shape and colour. | Nine checks tell you if the pictures are good: light, focus, dust, clogs. | One ZIP file per acquisition, ready for [EcoTaxa](https://ecotaxa.obs-vlfr.fr/), where you name the organisms. |

It needs no internet and no app: join its Wi-Fi, and open its pages in the browser of a computer, a tablet or a phone.

## Choose your PlanktoScope

FairScope makes two models, and ships them worldwide.

| [![Drawing of the PlanktoScope v2.6](documentation/docs/images/readme/v2-6.webp)](https://www.fairscope.com/planktoscope-v2-6) | [![Drawing of the PlanktoScope v3.0](documentation/docs/images/readme/v3-0.webp)](https://www.fairscope.com/planktoscope-v3) |
| :---: | :---: |
| **PlanktoScope v2.6**<br>In bamboo, ready to use or as a kit to assemble | **PlanktoScope v3.0**<br>Ready to use, light, runs on a power bank |
| Plankton from 50 to 200 µm | Plankton from 10 to 400 µm, with three optics |
| [See the v2.6](https://www.fairscope.com/planktoscope-v2-6) · [Buy the kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) · [Manual](https://www.fairscope.com/docs/planktoscope-v2-6) | [See the v3.0](https://www.fairscope.com/planktoscope-v3) · [Buy](https://www.fairscope.com/shop/planktoscope-v3-914) · [Manual](https://www.fairscope.com/docs/planktoscope-v3) |

## Find your page

| I want to | Go to |
| --- | --- |
| Start a new PlanktoScope | [Set up](https://docs.planktoscope.community/setup/) |
| Image a sample | [Your first acquisition](https://docs.planktoscope.community/operation/first-acquisition/) |
| Get my data out | [Your data](https://docs.planktoscope.community/operation/your-data/) |
| Update the software | [Update or reset](https://docs.planktoscope.community/operation/software-upgrades/) |
| Choose the software for my model | [Which software for which PlanktoScope](https://docs.planktoscope.community/setup/#which-software-for-which-planktoscope) |
| Fix a problem | [Troubleshooting](https://docs.planktoscope.community/troubleshooting/), then the [forum](https://www.fairscope.com/forum/1) |

## What is in this repository

![The browser talks to the web server, which sends each address to a program. The programs exchange messages with the hardware controller and the segmenter.](documentation/docs/reference/software/images/architecture.webp)

| Folder | What it does |
| --- | --- |
| [`controller/`](controller) | Drives the pump, the focus, the light and the camera (Python) |
| [`segmenter/`](segmenter) | Finds the organisms in the pictures and measures them (Python) |
| [`backend/`](backend), [`frontend/`](frontend), [`lib/`](lib) | Web pages of the instrument and their services (JavaScript) |
| [`node-red/`](node-red) | Dashboard, built with Node-RED |
| [`os/`](os) | Builds PlanktoScope OS, from Raspberry Pi OS |
| [`documentation/`](documentation) | Source of the [documentation](https://docs.planktoscope.community) |

[How the software is organised](https://docs.planktoscope.community/reference/software/architecture/) · [MQTT API](https://docs.planktoscope.community/reference/software/interfaces/mqtt/) · [Developer tips](https://docs.planktoscope.community/community/contribute/tips-and-tricks/) · [Changelog](CHANGELOG.md)

## Contribute

Report a bug or propose a change in the [issues](https://github.com/fairscope/PlanktoScope/issues), pick a [good first issue](https://github.com/fairscope/PlanktoScope/labels/good%20first%20issue), or read [how to contribute](CONTRIBUTING.md). Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

The [community page](https://www.fairscope.com/community) has the stories, the publications and the map of the users.

## License

- **Software**: [GPL-3.0](LICENSE-GPL-3.0), for every model.
- **Documentation**: [CC BY-SA 4.0](documentation/LICENSE).
- **[Published hardware files](https://github.com/fairscope/PlanktoScope/tree/software/v2025.0.0/hardware)** (v2.1, v2.5, and the parts list of the v2.6): [CERN-OHL-S-2.0](https://ohwr.org/cern_ohl_s_v2.txt).

> [!IMPORTANT]
> **If you share or sell a changed version, share your changes too.** Put it under the same license, and say where it comes from. For the software and the hardware, also give the source files, even when the software runs in an instrument that you sell. Changes that you keep for yourself stay yours.

FairScope holds the copyright of the v3.0 design, and of the photographs and drawings in the banner, the four steps and the two models. [Details by file](https://docs.planktoscope.community/community/license/)

## Citing PlanktoScope

If you use PlanktoScope in your research, please use the following BibTeX entry.

```
@article{Pollina2022PlanktoScope,
  author={Pollina, Thibaut and Larson, Adam G. and Lombard, Fabien and Li, Hongquan and Le Guen, David and Colin, Sébastien and de Vargas, Colomban and Prakash, Manu},
  title={PlanktoScope: Affordable Modular Quantitative Imaging Platform for Citizen Oceanography},
  journal={Frontiers in Marine Science},
  year={2022},
  doi={10.3389/fmars.2022.949428}
}
```

In the methods section of your article, also name the model you used and its maker. You can copy this sentence:

> Samples were imaged with a PlanktoScope v3.0 (FairScope, Saint-Martin-des-Champs, France).
