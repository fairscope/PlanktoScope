# Frequently asked questions

## Where can I buy a PlanktoScope?

[FairScope](https://www.fairscope.com/), the company started by the inventor of the PlanktoScope, sells the v3.0 ready to use, and the v2.6 ready to use or [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts, which you assemble in about a day. The v2.6 stays on sale [throughout 2027](https://www.fairscope.com/planktoscope-v2-6). See [Get a PlanktoScope](setup/index.md#get-a-planktoscope).

## Can I build one myself?

Yes, a [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit), a [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit) or a [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-kit), with guides that list the parts and show how to put them together.
FairScope sells the v2.6 [as a kit](https://www.fairscope.com/shop/101-005-planktoscope-v2-6-kit-to-assemble-97) with all its parts.
The designs of the v2.5 and the v2.1 [are open](community/contribute/hardware.md#where-the-files-are), and a [fablab](https://fablabs.io/labs) or a [hackerspace](https://wiki.hackerspaces.org/List_of_Hacker_Spaces) near you may have the tools, and people to help.
The v3.0 comes assembled.

## v3.0 or v2.6?

The v3.0 has a screen, runs on USB-C and takes flow cells of 100, 300 and 500 µm, for organisms of very different sizes. The v2.6 has one flow cell, of 300 µm, and you can assemble it yourself. FairScope [compares the two](https://www.fairscope.com/planktoscope#compare).

## Which software version should I use?

It depends on the model. A PlanktoScope v3.0 runs PlanktoScope OS 2026 and updates itself from the dashboard. A v2.6 or older runs v2025.0.0. See [Which software for which PlanktoScope](setup/index.md#which-software-for-which-planktoscope).

## What is the Wi-Fi password?

The password is `copepode`. The network is named `PlanktoScope` followed by the name of your machine, or starts with `pkscope-` on a v2.6 or older. See [Connect](operation/connect.md).

## Can I use a phone or a tablet?

Yes, with a web browser and 5 GHz Wi-Fi. On an iPad or an iPhone, the live image [can freeze](troubleshooting/index.md#on-an-ipad-or-an-iphone-the-preview-freezes).

## Can I connect it to my own Wi-Fi?

Not yet, but users have asked for it in [#886](https://github.com/fairscope/PlanktoScope/issues/886). Until then, use a cable [to your router](operation/connect.md#cable-to-a-router) or [to your computer](operation/connect.md#cable-to-your-computer).

## Do I need an internet connection?

No. The PlanktoScope makes its own Wi-Fi network, and the acquisition, the segmentation and the quality control all run on the machine, at sea as on land. You need internet only to [update the software](operation/software-upgrades.md) online and to load your data into EcoTaxa.

## Can I close the page while it works?

Yes. The acquisition and the segmentation run on the PlanktoScope, not in your browser.

## Where are my images?

They stay on the PlanktoScope until you delete them. [Get your data out](operation/your-data.md) explains how to copy them to your computer.

## How do I update the software?

On a v3.0, open the menu of the dashboard, then **Update your PlanktoScope**. See [Update or reset the software](operation/software-upgrades.md).

## Does an update erase my data?

On a v3.0, no. Your acquisitions are kept, and you choose the region and the time zone again, as said in [After an update](operation/software-upgrades.md#after-an-update). On a v2.6 or older, yes, because you write the whole card again. Copy your data first.

## How do I switch it off?

Open the menu with the name of your PlanktoScope, choose **Shutdown**, and wait before you unplug it. See [Switch off](setup/v3.0-first-start.md#switch-off).

## Can I drive the PlanktoScope from my own program?

Yes. Every part of the machine answers to MQTT messages. See the [MQTT API](reference/software/interfaces/mqtt.md).

## How do I cite the PlanktoScope?

In your methods, name the instrument and its maker: "Samples were imaged with a PlanktoScope v3.0 (FairScope, Saint-Martin-des-Champs, France)". If you built yours, write "a PlanktoScope v2.5 built from the open design files".

Then cite the article that describes it: [Pollina et al. 2022](https://doi.org/10.3389/fmars.2022.949428). As a BibTeX entry:

```bibtex
@article{Pollina2022PlanktoScope,
  author={Pollina, Thibaut and Larson, Adam G. and Lombard, Fabien and Li, Hongquan and Le Guen, David and Colin, Sébastien and de Vargas, Colomban and Prakash, Manu},
  title={PlanktoScope: Affordable Modular Quantitative Imaging Platform for Citizen Oceanography},
  journal={Frontiers in Marine Science},
  year={2022},
  doi={10.3389/fmars.2022.949428}
}
```

On a v3.0, the magnification (`high`, `medium` or `low`), the thickness of the flow cell and the size of a pixel are in the [table you export](reference/software/interfaces/exported-metadata.md), in the columns `acq_magnification`, `acq_flowcell_thickness` and `process_pixel`.

## Something does not work. Who can help?

[Troubleshooting](troubleshooting/index.md) lists the problems met so far, and what to do for each. It ends with [where to ask for help](troubleshooting/index.md#ask-for-help) and what to send.
