# Acquire

This section follows a sample from the water to EcoTaxa, with the dashboard of the 2026 software.

!!! tip "In short"

    1. [Collect a sample](sample-collection.md) and sieve it.
    2. On the dashboard: **Preview**, **Metadata**, **Acquisition**, **Segmentation**, **Validation**. See [Your first acquisition](first-acquisition.md).
    3. On **Validation**, check the quality panels, then click **Download .zip** for EcoTaxa.
    4. Rinse the fluidic path with distilled water.

```mermaid
flowchart LR
    A["Collect<br/>a sample"] --> B["Image it<br/>on the dashboard"]
    B --> C["Check<br/>the quality"]
    C --> D["Load it<br/>into EcoTaxa"]
    B -.-> E["Rinse the<br/>fluidic path"]
```

| Step | Page |
| --- | --- |
| Get water with plankton in it | [Collect a sample](sample-collection.md) |
| Fill the flow cell, focus, describe the sample, take the images, find the objects | [Your first acquisition](first-acquisition.md) |
| Decide whether the acquisition is good enough to keep | [Check the quality](quality-control.md) |
| Find a button or a field | [The dashboard, page by page](user-interface.md) |
| Rinse and store the flow cell | [Clean after each use](maintenance.md) |
| Copy the images and load them into EcoTaxa | [Get your data out](your-data.md) |

These pages describe the dashboard of the 2026 software, which runs on the PlanktoScope v3.0. A PlanktoScope on v2025.0.0 has another dashboard: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/operation/index.md).

## Protocol

For quantitative imaging, follow a protocol: a fixed way to sample, image and count, so that your results can be compared.
The community protocol is the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) on protocols.io, from the net to the counts in EcoTaxa.
The **Learn the basics** item of the dashboard's menu opens it.
A [PDF of its older version 4](protocol-v4.pdf) is kept for offline use.

This documentation does not copy the protocol: it explains the instrument and its software, and other protocols can exist.

!!! note "The protocol was written for another model"

    Version 5 of the protocol is written for the PlanktoScope v2.6 with the software v2025.0.0, and for organisms of 20 to 200 µm with the 25 mm tube lens and the 12 mm objective lens (the **Medium Mag** setting).
    Its method applies to every PlanktoScope, but the screens of the 2026 software are different:

    | In the protocol | In the 2026 software |
    | --- | --- |
    | **Sample** tab | **Metadata** page |
    | **Optic Configuration** tab: light, focus, pump, white balance | **Preview** page, and its **Calibrate** button |
    | **Fluidic Acquisition** tab | **Acquisition** page |
    | **Segmentation** tab | **Segmentation** page |
    | **Gallery** tab | Gallery of the **Validation** page, and the [file browser](your-data.md#copy-your-data-to-your-computer) |
    | **Hardware Settings** tab: pixel size, pump steps | Magnification setting of the **Acquisition** page, and the [Calibration page](calibration.md#the-calibration-page) |
    | White balance computed by hand with ImageJ | [Camera calibration](calibration.md#camera-calibration), automatic |
