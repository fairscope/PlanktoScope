---
hide:
  - toc
---

# PlanktoScope documentation

The PlanktoScope is a portable microscope for plankton, made by FairScope, with open-source software. It pumps a water sample through a flow cell, takes images of it, then cuts out each organism and measures it, so that you can count and identify what lives in the water.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

This site covers the PlanktoScope software, version 2026: the dashboard you open in your web browser, the data it produces and how to keep it up to date. The instruction manuals of the instrument are on [fairscope.com](https://www.fairscope.com/docs).

Not sure which software you need? See [Which software for which PlanktoScope](setup/index.md#which-software-for-which-planktoscope).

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

## About the project

Plankton are the living things that drift with the currents in oceans, rivers and lakes. Most are too small to see without a microscope. Knowing which plankton live where, and how they change, tells us how healthy the water is.

Most instruments that image plankton are large and expensive. The PlanktoScope aims to be one that anyone can use, anywhere: scientists, but also sailors, fish and shellfish farmers, teachers and students. Its software is developed in the open by FairScope and a [community](community/index.md) of users and contributors around the world.
