# Check the quality of an acquisition

!!! tip "In short"

    1. On **Validation**, press **Open** on the acquisition.
    2. Read the nine **Quality Control** panels: green is good, orange is to review, red needs an action.
    3. Fix the cause of each red panel with the table below, then take a new acquisition.

The **Validation** page of the dashboard checks each segmented acquisition with nine panels. Each panel shows one measurement and a verdict. The **View details** button of a panel opens its details, with the advice of the dashboard.

Panels 1 to 4 look at the background of the images, with no objects: the segmenter computes it from the first images of the acquisition (nine of the first ten). Panels 5 to 9 look at the objects found.

## What to do when a panel warns

| Panel | What it checks | What to do |
| --- | --- | --- |
| 1. Lightness calibration | The background is neither too dark nor too bright. | Run **Calibrate** on Preview again. |
| 2. Saturation calibration | The background has no colour cast. | Run **Calibrate** on Preview again. |
| 3. Cleanness of optical trail | No dark spots: dust or dirt on the flow cell or the lenses. | Rinse the flow cell, then clean the outside of the flow cell and the lenses. |
| 4. Flowcell Alignment | The light is even from one edge of the image to the other. | Seat the flow cell properly in its holder. If the edges are too bright, lower the light with a new calibration. |
| 5. Object Focus Quality | The objects are sharp. | Focus again on Preview. |
| 6. Flowcell Clogging | Objects do not stay stuck at the same place. | Rinse the flow cell; sieve or dilute the sample. |
| 7. Sample Concentration | There are enough objects in each image. | Concentrate the sample. |
| 8. Flow Stability | The number of objects is steady from one image to the next. | Look for air bubbles, clogs and leaks in the tubing; mix the sample. |
| 9. Spatial Distribution | The objects are spread across the width of the flow cell. | Check the tubing for a partial clog and the seating of the flow cell. |

## Thresholds

The verdict of each panel comes from these limits.

| Panel | Measurement | Good | To review | Needs an action |
| --- | --- | --- | --- | --- |
| 1. Lightness calibration | Mean brightness of the background, from 0 to 255. The target is 230. | 220 to 240 | 200 to 220, or above 240 | Below 200 |
| 2. Saturation calibration | Colour saturation of the background | 5% or less | 5% to 10% | Above 10% |
| 3. Cleanness of optical trail | Number of dark spots in the background. The top and bottom 5% of the image are ignored. | 0 | 1 or 2 | 3 or more |
| 4. Flowcell Alignment | Illumination quality score | 85% or more | 70% to 85% | Below 70% |
| 5. Object Focus Quality | Share of objects that the dashboard counts as sharp, from the focus score of each object | 70% or more | 50% to 70% | Below 50% |
| 6. Flowcell Clogging | Share of objects that stay at the same place for 8 images or more | Below 5% | 5% to 10% | 10% or more |
| 7. Sample Concentration | Mean number of objects per image | 30 or more | 10 to 30 | Below 10 |
| 8. Flow Stability | Variation of the number of objects per image (coefficient of variation) | Below 30% | 30% to 60% | 60% or more |
| 9. Spatial Distribution | Largest gap between the share of objects in one third of the image width and an even 33.3% | 9 points or less | 9 to 18 points | Above 18 points |

Panel 4 also names a fault when it finds one: an edge of the image that reaches the limit of the sensor (above 250), an edge much brighter than the centre, or a dark edge where the side of the flow cell is in the image.

The panels do not check that the [magnification setting](first-acquisition.md#choose-the-magnification-of-the-parts-you-mounted) matches the parts mounted. Check it yourself: nothing in the images shows a wrong setting.

## The gallery

Below the panels, the **Gallery** shows the objects found, with a scale bar.

| Control | What it does |
| --- | --- |
| **Image zoom** | Changes the size of the thumbnails. |
| **Filter by ID** | Shows the objects whose ID contains what you type. |
| **Sort by metric** | Sorts the objects by a measurement, for example **Equivalent Diameter** or **Sharpness**. The **Metrics Glossary** explains each measurement. |
| **Per page** | Sets the number of objects on a page. |
| Click on an object | Opens its measurements, in pixels and in µm. |

For a very large acquisition, the gallery only shows the largest objects, and says so above the thumbnails. The EcoTaxa file always holds all the objects.

## Next

[Get your data out](your-data.md).
