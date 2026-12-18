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

For quantitative imaging, follow the community protocol [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) on protocols.io. The **Learn the basics** item of the dashboard's menu opens it. A [PDF of its version 4](protocol-v4.pdf) is available for offline use.
