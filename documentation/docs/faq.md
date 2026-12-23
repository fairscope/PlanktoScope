# Frequently asked questions

## Where can I buy a PlanktoScope?

[FairScope](https://www.fairscope.com/), the company started by the inventor of the PlanktoScope, sells it. See [Get a PlanktoScope](setup/index.md#get-a-planktoscope).

## Can I build one myself?

Yes. The designs are open. The guides list the parts and the assembly steps of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-kit), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit) and the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-kit). FairScope sells the main parts of the v2.6. A [fablab](https://fablabs.io/labs) or a [hackerspace](https://wiki.hackerspaces.org/List_of_Hacker_Spaces) near you may have the tools and people to help.

## Which software version should I use?

It depends on the model. A PlanktoScope v3.0 runs PlanktoScope OS 2026 and updates itself from the dashboard. A v2.6 or older runs v2025.0.0. See [Which software for which PlanktoScope](setup/index.md#which-software-for-which-planktoscope).

## What is the Wi-Fi password?

`copepode`. The network is named `PlanktoScope` followed by the name of your machine. On a v2.6 or older, it starts with `pkscope-`. See [Connect](operation/connect.md).

## Do I need an internet connection?

No. The PlanktoScope makes its own Wi-Fi network and everything runs on the machine: acquisition, segmentation and quality control. You need internet only to [update the software](operation/software-upgrades.md) online and to load your data into EcoTaxa.

## Where are my images?

On the PlanktoScope, until you copy them. See [Get your data out](operation/your-data.md).

## Can I drive the PlanktoScope from my own program?

Yes. Every part of the machine answers to MQTT messages. See the [MQTT API](reference/software/interfaces/mqtt.md).

## Something does not work. Who can help?

See [Troubleshooting](troubleshooting/index.md), then ask the community on [Slack](https://www.fairscope.com/slack) or on the [forum](https://www.fairscope.com/forum/planktoscope-q-a-1), or open a ticket: [Technical support](https://www.fairscope.com/customer-service).
