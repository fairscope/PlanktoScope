# Acquire

Follow a sample from the water to EcoTaxa.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px;font-size:15px;line-height:1.4;margin:0 0 16px" markdown>
<div markdown>
![A plankton net](images/acquire/collect.webp)
**[Collect](sample-collection.md)**<br/>Tow a net, sieve
</div>
<div markdown>
![Sharp organisms on a light background](images/acquire/image.webp)
**[Image](first-acquisition.md)**<br/>The five pages of the dashboard
</div>
<div markdown>
![Coloured gauges of the quality panels](images/acquire/quality.webp)
**[Check](quality-control.md)**<br/>Read the quality panels
</div>
<div markdown>
![A zip file goes to EcoTaxa](images/acquire/export.webp)
**[Export](your-data.md)**<br/>Load it into EcoTaxa
</div>
<div markdown>
![Distilled water poured into the syringe](images/acquire/rinse.webp)
**[Rinse](maintenance.md)**<br/>Distilled water, after each use
</div>
</div>

Looking for a button or a field? See [the dashboard, page by page](user-interface.md).

The software v2025.0.0, for the older models, has [its own documentation](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/operation/index.md).

## Protocol

To compare your results with others, follow a protocol: a fixed way to sample, image and count.
The community uses the [PlanktoScope protocol for plankton imaging](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) on protocols.io, from the net to the counts in EcoTaxa.
The **Learn the basics** item of the dashboard's menu opens it.

This documentation explains the instrument and its software, and other protocols can exist. For a v3.0, [Image a plankton sample](image-a-plankton-sample.md) gives the steps of this protocol in short, and links to it for the details.

??? note "The protocol was written for another model"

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
