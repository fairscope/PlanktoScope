---
hide:
  - toc
---

# PlanktoScope documentation

The PlanktoScope is a microscope that you carry to the water. It draws a sample past its lens and photographs the plankton in it, then cuts each organism out of the picture and measures it. It shows you what lives in your lake or along your coast, so that you can count it and give it a name.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

You drive it from your web browser, on a page called the dashboard. This documentation follows its software, version 2026, from the first start to the pictures and measurements that you take home, and through each update. The instrument itself has [its own manuals](https://www.fairscope.com/docs).

If you are not sure which software goes with your PlanktoScope, [look it up by model](setup/index.md#which-software-for-which-planktoscope).

!!! tip "In short"

    1. Switch the PlanktoScope on and wait two minutes.
    2. Join the Wi-Fi `PlanktoScope {machine-name}` with the password `copepode`.
    3. Open [http://192.168.4.1](http://192.168.4.1), then follow [Your first acquisition](operation/first-acquisition.md).

## Find your page

<div class="grid cards" markdown>

-   :material-rocket-launch-outline:{ .lg .middle } __Set up__

    ---

    [First start (v3.0)](setup/v3.0-first-start.md)

    [Connect to your PlanktoScope](operation/connect.md)

    [Install the software](setup/software/standard-install.md)

    [Calibrate](operation/calibration.md)

-   :material-microscope:{ .lg .middle } __Acquire__

    ---

    [Collect a sample](operation/sample-collection.md)

    [Your first acquisition](operation/first-acquisition.md)

    [Check the quality](operation/quality-control.md)

    [The dashboard, page by page](operation/user-interface.md)

-   :material-database-arrow-down-outline:{ .lg .middle } __Data and updates__

    ---

    [Get your data out](operation/your-data.md)

    [Update or reset the software](operation/software-upgrades.md)

    [Back up the SD card](operation/clone-sd.md)

-   :material-lifebuoy:{ .lg .middle } __Help and community__

    ---

    [Troubleshooting](troubleshooting/index.md)

    [FAQ](faq.md)

    [Community](community/index.md)

    [Contribute](community/contribute/index.md)

-   :material-book-open-variant:{ .lg .middle } __Reference__

    ---

    [How the software is organised](reference/software/architecture.md)

    [How objects are found and measured](reference/software/functionalities/segmentation.md)

    [Exported metadata](reference/software/interfaces/exported-metadata.md)

    [MQTT API](reference/software/interfaces/mqtt.md)

</div>

## Where the PlanktoScope comes from {: #about-the-project }

From November 2014 to January 2016, 27 sailing crews collect plankton from their own boats for Plankton Planet, a project based in Roscoff, in Brittany. They dry it in a pan on the gas cooker, then post it to the laboratory in a plain envelope. Most of them never see what they have caught.

The PlanktoScope is imagined for them. In January 2018, it is in the middle of the Pacific with Guirec Soudée, who nets plankton and photographs it on board. Since then it has shown the plankton of Lake Geneva, of an estuary in Senegal and of the fjords of Svalbard, at the foot of the glaciers.

FairScope builds it near Morlaix, and others make their own from the open designs of the v2.1 and the v2.5. The software is open source, and it gets better each time someone reports a problem or proposes a change. [Meet the community](community/index.md), or [read the whole story](https://www.fairscope.com/story).
