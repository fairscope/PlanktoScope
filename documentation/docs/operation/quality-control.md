# Check the quality of an acquisition

As long as you still have the sample, a PlanktoScope acquisition that went wrong can be taken again. On **Validation**, press **Open** on the acquisition, and nine panels tell you whether it is good enough to keep.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

![The nine Quality Control panels, numbered from 1 to 9, some green, some orange, some red](images/quality/panels.webp)

**Green** is good, **Orange** is to review, and **Red** needs an action. Fix the cause with the table below, then take a new acquisition. The one shown here has a problem of light, of cleanliness and of flow.

The **i** button of a panel opens its details, with the advice of the dashboard.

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

### What the faults look like

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![An image that is dark and yellow](../troubleshooting/images/coloured.webp)
**Panels 1 and 2.** Dark, coloured background: calibrate.
</div>
<div markdown>
![An image with a black left edge](images/first-acquisition/image-dark-edge.webp)
**Panel 4.** Dark edge: seat the flow cell again.
</div>
<div markdown>
![A blurry image](images/first-acquisition/image-blurry.webp)
**Panel 5.** Blurry objects: focus again.
</div>
</div>

All three come from one good image, modified to show each fault.

!!! warning "The panels do not check the magnification"

    Check yourself that the [magnification setting](first-acquisition.md#magnification) matches the parts mounted, because nothing in the images shows a wrong setting.

## The gallery

Below the panels, the **Gallery** shows the objects found, each with a scale bar. This is where you see whether they are organisms, and whether they are whole.

![The controls of the gallery, numbered: 1 Image zoom, 2 Filter by ID, 3 Sort by metric, 4 Per page, 5 an object](images/quality/gallery.webp)

1. **Image zoom**: the size of the thumbnails.
2. **Filter by ID**: only the objects whose ID contains what you type.
3. **Sort by metric**: by a measurement, for example **Equivalent Diameter** or **Sharpness**. The book icon opens the **Metrics Glossary**, which explains each one.
4. **Per page**: the number of objects on a page.
5. **An object**: click on it to open its measurements, in pixels and in µm.

For a very large acquisition, the gallery only shows the largest objects, and says so above the thumbnails. The EcoTaxa file always holds all the objects.

## Thresholds

??? info "The limits of each panel"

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

    Panels 1 to 4 look at the background of the images, the light and the glass without the objects. The segmenter computes it from the first images of the acquisition (nine of the first ten). Panels 5 to 9 look at the objects found.

    Panel 4 also names a fault when it finds one: an edge of the image that reaches the limit of the sensor (above 250), an edge much brighter than the centre, or a dark edge where the side of the flow cell is in the image.

## Next

When the acquisition is good, [get your data out](your-data.md).
