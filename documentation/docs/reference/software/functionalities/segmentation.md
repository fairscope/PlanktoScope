# Image segmentation

A raw image shows the water of the flow cell with everything that it carries. The **segmenter** is the program of the PlanktoScope that finds the objects in these images, measures each of them, and writes one zip file for [EcoTaxa](https://ecotaxa.obs-vlfr.fr/). You start it from the [Segmentation page](../../../operation/first-acquisition.md#segmentation) of the dashboard.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:12px;font-size:15px;line-height:1.4;margin:0 0 16px" markdown>
<div markdown>
![An even, light background](../images/seg-1-background.webp)
**[Background](#1-background)**<br/>What does not move
</div>
<div markdown>
![The image divided by the background](../images/seg-2-corrected.webp)
**[Corrected](#2-corrected-image)**<br/>Only the objects are left
</div>
<div markdown>
![White objects on black](../images/seg-3-mask.webp)
**[Mask](#3-mask)**<br/>What is darker
</div>
<div markdown>
![A blue box around each object](../images/seg-4-objects.webp)
**[Objects](#4-objects)**<br/>20 µm or more, by default
</div>
<div markdown>
![Five objects, each cut out](../images/seg-5-export.webp)
**[Results](#5-results)**<br/>One image each, and a table
</div>
</div>

These pictures come from a real acquisition on a PlanktoScope v3.0 (300 µm flow cell), with the segmenter and its default settings. They show part of one image, and the small cut-outs are enlarged.
The segmenter found five objects here. The copepod and the small organism beside it are easy to see. The third is cut by the edge of the image. The two smallest are blurred specks that cannot be identified, and one of them is at the same place on another image, as dust stuck to the glass would be. This is why the objects have to be checked before they are counted.

## Steps

The segmenter works on one acquisition at a time, image after image, in the order of their names.

### 1. Background

The segmenter computes a **background image** from the first 10 images of the acquisition, where each pixel takes the median of the 10 values at its place. An object that passes on one image disappears, and what stays on every image (uneven light, dust on the glass) remains.

The median needs an odd number of images, so 9 are really used. With fewer than 10 images, all of them are used, minus one if their number is even.

The background is computed again when one image gives over 20 objects more than the average of the images before it. This happens for example when the light or the focus changed. The new background uses the 10 images that follow, or the 10 images before when the end of the acquisition is near.

!!! warning

    In a very dense sample, a pixel can be covered by objects on more than half of the 10 images. The background then holds a ghost of these objects, and the segmenter misses objects at this place. Dilute the sample, as advised in [Check the quality](../../../operation/quality-control.md).

### 2. Corrected image

Each raw image is divided by the background, pixel by pixel. The background becomes a uniform, almost white grey, and the objects keep their colours. The result is then scaled: the values from 0 to 1.04 become 0 to 255. The background, at 1, becomes 245, and a pixel 4 % brighter than the background is pure white.

### 3. Mask

The mask says which pixels belong to an object. It is built in this order:

| Operation | What it does |
| --- | --- |
| Threshold | Keeps the pixels darker than a threshold. The threshold is computed for each image with the [triangle method](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html#gae8a4a146d1ca78c626a53577199e9c57) |
| Remove previous mask (optional, off by default) | Drops what was at the same place on the image before: objects stuck on the glass. The dashboard has no button for it: it is the setting `remove_previous_mask` of the [MQTT API](../interfaces/mqtt.md#segmenter). When it is off, the image before plays no part |
| Erode, 2 × 2 pixel square | Removes isolated pixels |
| Dilate, 8 pixel disc | Grows what is left, to join the parts of one object |
| Close, 8 pixel disc | Fills the small holes |
| Erode, 8 pixel disc | Brings the objects back to their size |

### 4. Objects

Each connected area of the mask is a candidate object. The segmenter keeps those whose **equivalent diameter** (the diameter of a disc with the same area, holes excluded) is at least the minimum size.

Two values decide:

| Value | Where you set it |
| --- | --- |
| Minimum size, `process_min_ESD`, in µm | In the **Minimal area-equivalent diameter (µm)** field, when you start a segmentation. It is 20 µm at first, then the field proposes the last value used: check it |
| Size of a pixel, `process_pixel`, in µm | On the Acquisition page, with the magnification, or with the [Pixel Size](../../../operation/calibration.md#pixel-size) tool |

The minimum size is divided by the size of a pixel, to compare it with the objects, measured in pixels:

| Magnification | Size of a pixel, by default | 20 µm is | Smallest area kept |
| --- | --- | --- | --- |
| High Mag | 0.53 µm | 37.7 pixels | 1119 pixels |
| Medium Mag | 0.75 µm | 26.7 pixels | 559 pixels |
| Low Mag | 1.34 µm | 14.9 pixels | 175 pixels |

If the acquisition has no valid `process_pixel`, the minimum size is read as a number of pixels.

??? info "v2.3 to v2025.0.0"

    The minimum size was not chosen for each segmentation. It was `acq_minimum_mesh`, in µm: the **Minimal fraction size (µm)** field of the Sample page, saved with the acquisition. The rule changed with the release:

    | Release | An object was kept when | For 20 µm, at 0.75 µm per pixel |
    | --- | --- | --- |
    | v2024.0.0 and v2025.0.0 | Its area, holes **included**, was at least `π × (acq_minimum_mesh / 2 / process_pixel)²` pixels | 559 pixels |
    | v2.3 and v2023.9.0 | The area of its bounding box was at least `(2 × acq_minimum_mesh / process_pixel)²` pixels | 2845 pixels |

    In v2024.0.0 and v2025.0.0, the number of pixels is the same as in the table above, but an object with holes could be kept and is left out by the new rule. In v2.3 and v2023.9.0, a round object was kept only from twice `acq_minimum_mesh`: 40 µm for 20 µm.

    The sizes of the objects were written in pixels: see [Is my table in µm or in pixels?](../interfaces/exported-metadata.md#is-my-table-in-m-or-in-pixels)

For each object kept, the segmenter:

- measures it (see [Measurements](#measurements)),
- cuts its image out of the corrected image, with a margin of up to 10 pixels on each side (less for an object near the edge of the image), and saves it as `<image>_<n>.jpg`.

### 5. Results

| What | Where |
| --- | --- |
| One image per object | `objects/` folder of the data, same sub-folders as the acquisition |
| EcoTaxa zip: the object images and a table of their measurements | `ecotaxa_<sample>_<acquisition>.zip`, see [Exported metadata](../interfaces/exported-metadata.md) |
| Control images of each step: background (`flat_color.jpg`), corrected image, masks, image with the objects outlined | `clean/` folder of the data |
| `done.txt` | In the folder of the acquisition. It marks the acquisition as segmented |

The folders are described in [Get your data out](../../../operation/your-data.md#where-the-data-are).

## Measurements

Each measurement is a column of the EcoTaxa table, with the prefix `object_`: `area` is the column `object_area`.

[Exported metadata](../interfaces/exported-metadata.md#the-columns-one-by-one) shows each column with a picture and its formula.

Lengths are in µm and areas in µm², converted with the size of a pixel (`process_pixel`). Positions in the image are in pixels. If the acquisition has no valid pixel size, everything is in pixels.

The values come from the [region properties of scikit-image](https://scikit-image.org/docs/stable/api/skimage.measure.html#skimage.measure.regionprops).

![A small organism with its outline, the disc of the same area, the ellipse that fits it best and its bounding box](../images/measures.webp)

Most measurements come from these four shapes.

### Size

| Name | Unit | Meaning |
| --- | --- | --- |
| `area` | µm² | Area of the object, holes filled |
| `area_exc` | µm² | Area of the object, holes excluded |
| `%area` | 0 to 1 | Share of the object made of holes: `1 - area_exc / area`. Despite its name, it is not a percentage |
| `equivalent_diameter` | µm | Diameter of the disc with the same area as `area_exc` |
| `perim.` | µm | Length of the outline, plus the edges of the holes |
| `convex_area` | µm² | Area of the convex hull: the smallest shape without hollows that contains the object |
| `width`, `height` | µm | Size of the bounding box: the smallest upright rectangle that contains the object |
| `bounding_box_area` | µm² | Area of the bounding box |

### Shape

| Name | Unit | Meaning |
| --- | --- | --- |
| `major`, `minor` | µm | Long and short axes of the ellipse that fits the object best |
| `elongation` | | `major / minor`. 1 for a disc, higher for a long object |
| `eccentricity` | 0 to 1 | Eccentricity of the same ellipse. 0 for a disc |
| `angle` | degrees | Angle between the long axis and the horizontal axis of the image, from 0 to 180, counted anticlockwise as you look at the image: 0 or 180 for a horizontal object, 45 for an object that rises to the right, 90 for a vertical one, 135 for an object that goes down to the right |
| `circ.` | | Roundness, holes filled: `4π × area / perim.²`. The values are high for round, compact objects, and lower for long or irregular ones. The outline of a shape made of pixels is measured approximately, so the value is not exactly 1 for a disc and is not capped: a drawn disc gives about 0.9 to 0.95 above 20 pixels across, and more than 1 under about 10 pixels across |
| `circex` | | Roundness, holes excluded: `4π × area_exc / perim.²`. Same remark as for `circ.` |
| `perimareaexc` | 1/µm | `perim. / area_exc` |
| `perimmajor` | | `perim. / major` |
| `extent` | 0 to 1 | Share of the bounding box filled by the object |
| `solidity` | 0 to 1 | Share of the convex hull filled by the object. Low for an object with spines or arms |
| `euler_number` | | 1 minus the number of holes |

### Position in the raw image

| Name | Unit | Meaning |
| --- | --- | --- |
| `label` | | Number of the object in the acquisition, from 0. It keeps counting from one image to the next, while the `<n>` in the name of the object starts again at 0 on each image |
| `bx`, `by` | pixels | Top-left corner of the bounding box, from the top-left corner of the image |
| `bw`, `bh` | pixels | Width and height of the bounding box |
| `x`, `y` | pixels | Centre of gravity of the object, from the top-left corner of the image |
| `local_centroid_col`, `local_centroid_row` | pixels | The same, from the top-left corner of the bounding box |

### Colour and sharpness

The colours are measured on the pixels of the object, in the [hue, saturation, value](https://en.wikipedia.org/wiki/HSL_and_HSV) system.

| Name | Range | Meaning |
| --- | --- | --- |
| `MeanHue`, `StdHue` | 0 to 179 | Mean and standard deviation of the hue: the colour itself |
| `MeanSaturation`, `StdSaturation` | 0 to 255 | Mean and standard deviation of the saturation: 0 is grey, 255 a vivid colour |
| `MeanValue`, `StdValue` | 0 to 255 | Mean and standard deviation of the value: 0 is black, 255 is white |
| `blur_laplacian` | | Sharpness of the object: the energy of the Laplacian divided by the energy of the gradient, measured on the object and one pixel around it. Higher is sharper, whatever the size and the contrast of the object. The [focus panel](../../../operation/quality-control.md#thresholds) of the quality control uses it |
| `threshold` | 0 to 255 | Threshold used for the mask of this image |

The outline of each object is also computed. It is used by the dashboard and is not in the EcoTaxa table.
