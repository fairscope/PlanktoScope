# Exported metadata

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    The **Download .zip** button of the Validation page gives one zip file per acquisition, ready to load into [EcoTaxa](https://ecotaxa.obs-vlfr.fr/). It holds one image per object and one table with one line per object. To load it, see [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa).

This page describes the table.

## Content of the zip

| File | Content |
| --- | --- |
| `<image>_<n>.jpg` | One JPEG per object found by the segmenter: object number `n` of the raw image `<image>` |
| `ecotaxa_<sample>_<acquisition>.tsv` | The table: one line per object |

The zip itself is named `ecotaxa_<sample>_<acquisition>.zip`, with spaces replaced by `_`. When the acquisition name starts with the sample name, the sample name is written only once.
On this page, `<sample>` is the sample id that the dashboard sends: the project, `_`, then the **Sample ID** you typed, as in `Bay_survey_Station_4`. See [Identifiers](#identifiers).

| | Name of the zip |
| --- | --- |
| With v2026.0.1 | The names as typed, apart from the spaces |
| From the next release | Each character other than a letter without accent, a digit, `.`, `_` or `-` also becomes `_`. When a character was replaced, the name ends with `_` and 8 characters computed from the two names, so that two different names never give the same file |

## Format of the table

The table follows the EcoTaxa import format:

- Columns are separated by tabs; the file is in UTF-8.
- Line 1 holds the column names.
- Line 2 holds the type of each column: `[f]` for numbers, `[t]` for text.
- Each next line describes one object.

The metadata of the sample, the acquisition and the processing are repeated on every line.

## Columns

Each column name starts with the level it describes.

| Prefix | Level | Columns |
| --- | --- | --- |
| `img_` | Image file | `img_file_name`, the JPEG of the object; `img_rank`, always `0`: EcoTaxa numbers the images of an object from 0, and there is one image per object |
| `object_` | One object | `object_id`; where and when the sample was taken: `object_date`, `object_time` (UTC), `object_lat`, `object_lon`, their `_end` versions; then the [measurements](../functionalities/segmentation.md#measurements) of the object |
| `acq_` | The acquisition | `acq_id`, `acq_instrument`, `acq_instrument_serial_number`, camera settings (`acq_camera_resolution`, `acq_camera_iso`, `acq_camera_shutter_speed`), number of images (`acq_nb_frame`), volumes, `acq_local_datetime`, `acq_uuid` |
| `sample_` | The sample | `sample_id`, `sample_project`, `sample_operator`, sampling gear and its settings, `sample_depth_min`, `sample_depth_max`, `sample_uuid` |
| `process_` | The segmentation | `process_id`, `process_datetime` (UTC), `process_uuid`, `process_pixel` (size of a pixel, in µm), and the seven operations applied, `process_1st_operation` to `process_7th_operation` |

The sample and acquisition columns are what you typed on the [Metadata](../../../operation/user-interface.md#metadata) and [Acquisition](../../../operation/user-interface.md#acquisition) pages. Only the fields shown for your sampling gear are filled.

The measurements of each object are prefixed with `object_`: the area is the column `object_area`.
Lengths are in µm and areas in µm² when the acquisition has a valid pixel size (`process_pixel`); without it, they are in pixels and pixels².
Positions in the image (`object_bx`, `object_by`, `object_bw`, `object_bh`, `object_x`, `object_y`, `object_local_centroid_col`, `object_local_centroid_row`) are always in pixels.

### Is my table in µm or in pixels?

Look at the column `process_pixel_applied`.

| `process_pixel_applied` | Written by | Lengths and areas |
| --- | --- | --- |
| `True` | v2026.0.0 or newer | Already in µm and µm². Do not convert them again |
| Absent | v2025.0.0 or older | In pixels and pixels², even when `process_pixel` is filled |
| Absent | v2026.0.0 or newer, without a valid pixel size | In pixels and pixels² |

The columns have the same names in both cases. Do not mix the two kinds of tables in one analysis.

### All the columns of the sample, the acquisition and the processing

The type is the one of line 2 of the table. The measurements of the objects are in [Image segmentation](../functionalities/segmentation.md#measurements).

??? info "Place and time"

    | Column | Type | Unit or format | Filled for |
    | --- | --- | --- | --- |
    | `object_date` | `[t]` | `2026-06-12`, UTC | Every sampling gear |
    | `object_time` | `[t]` | `0941`: hours and minutes, UTC | Every sampling gear |
    | `object_lat`, `object_lon` | `[f]` | Decimal degrees. South and west are negative | Every sampling gear |
    | `object_date_end`, `object_time_end`, `object_lat_end`, `object_lon_end` | As above | As above | Horizontal net |

    For **Lab culture** and **Demo / Test**, the dashboard fills the date, the time and the position by itself: do not use the position unless you typed it.

??? info "Sample"

    | Column | Type | Unit or content | Filled for |
    | --- | --- | --- | --- |
    | `sample_project`, `sample_operator`, `sample_gear`, `sample_comment` | `[t]` | What you typed. With the gear **Demo / Test**, the project is always `TEST_DEBUG` | Every sampling gear |
    | `sample_id` | `[t]` | See [Identifiers](#identifiers) | Every sampling gear |
    | `sample_net_mouth_diameter`, `sample_net_length` | `[f]` | cm | Nets |
    | `sample_net_mesh_size` | `[f]` | µm | Nets. Also written for a Niskin bottle, where it has no meaning |
    | `sample_filtered_volume` | `[f]` | L | Nets |
    | `sample_depth_min`, `sample_depth_max` | `[f]` | m | Nets and Niskin bottle |
    | `sample_collected_volume` | `[f]` | mL | Nets and Niskin bottle |
    | `sample_concentration_factor` | `[f]` | No unit | Nets and Niskin bottle |
    | `sample_sieve_mesh_size` | `[f]` | µm | Nets and Niskin bottle |
    | `sample_uuid` | `[t]` | Random identifier, new for each acquisition | Every sampling gear |

    For **Lab culture** and **Demo / Test**, the collected volume, the concentration factor and the sieve can hold values left from an earlier sample: ignore them.

??? info "Acquisition"

    | Column | Type | Unit or content | Written by |
    | --- | --- | --- | --- |
    | `acq_id` | `[t]` | See [Identifiers](#identifiers) | Dashboard |
    | `acq_comment` | `[t]` | What you typed | Dashboard |
    | `acq_magnification` | `[t]` | `high`, `medium` or `low` | Dashboard |
    | `acq_tube_lens_reference`, `acq_objective_lens_reference` | `[t]` | Lenses of this magnification | Dashboard |
    | `acq_flowcell_thickness` | `[f]` | µm | Dashboard |
    | `acq_interframe_volume` | `[f]` | mL. The page shows µL: 6 µL is written `0.006` | Dashboard |
    | `acq_interframe_flowrate` | `[f]` | mL/min, as set on the Acquisition page | Dashboard |
    | `acq_stabilization_delay` | `[f]` | s | Dashboard |
    | `acq_imaged_volume`, `acq_pumped_volume` | `[f]` | mL, for the number of images asked for | Dashboard |
    | `acq_led_intensity` | `[f]` | Light, from 0 to 1 | Dashboard |
    | `acq_instrument` | `[t]` | Model, for example `PlanktoScope v3.0` | Settings of the machine |
    | `acq_volume`, `acq_minimum_mesh`, `acq_maximum_mesh` | `[f]` | Fixed values of the settings, not measured: ignore them | Settings of the machine |
    | `acq_status` | `[t]` | State of the page, only with a vertical net: ignore it | Dashboard |
    | `acq_nb_frame` | `[f]` | Images really taken | Imager |
    | `acq_local_datetime` | `[t]` | `2026-06-12T11:41:07`, in the time zone of the PlanktoScope | Imager |
    | `acq_camera_resolution` | `[t]` | `4056x3040`, in pixels | Imager |
    | `acq_camera_iso` | `[f]` | Sensitivity | Imager |
    | `acq_camera_shutter_speed` | `[f]` | µs | Imager |
    | `acq_uuid` | `[t]` | Random identifier | Imager |
    | `acq_instrument_serial_number` | `[t]` | Absent when the machine has none | Imager |

??? info "Processing"

    | Column | Type | Unit or content | Written by |
    | --- | --- | --- | --- |
    | `process_pixel`, `process_pixel_size` | `[f]` | Size of a pixel, in µm. The sizes are computed with `process_pixel` | Dashboard |
    | `process_min_ESD` | `[f]` | µm. The minimum size of the last segmentation started **before** this acquisition, not of this one: do not rely on it | Dashboard |
    | `process_pixel_applied` | `[t]` | `True` when the sizes are in µm | Segmenter |
    | `process_datetime` | `[t]` | `2026-06-12T10:02:31.686697`, UTC | Segmenter |
    | `process_id`, `process_uuid` | `[t]` | Identifiers of the segmentation | Segmenter |
    | `process_1st_operation` to `process_7th_operation` | `[t]` | Each step, with its settings | Segmenter |

## The columns in pictures

The objects in the pictures of position, size, shape, colour and sharpness come from one real PlanktoScope image. The small organisms in the volumes, dilution and sieve drawings were imaged by FairScope with a PlanktoScope V2.6, in a sample of the Calanque d'En-Vau (France, 22 October 2024); those in the other drawings come from other PlanktoScope images. The numbers under the pictures are examples, to compare one object with another. The picture that the software saves for each object is cut closer: its box, plus 10 pixels on each side.

### Sample

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A large volume of water filtered into a small jar](../images/columns/volumes.webp)<br>
**`sample_filtered_volume`, `sample_collected_volume`**<br>Water filtered, and what you kept
</div>
<div markdown>
![The same organisms in twice the water, the same water and half the water](../images/columns/dilution.webp)<br>
**`sample_concentration_factor`**<br>What you did to the sample afterwards
</div>
<div markdown>
![A plankton net with its opening, its length and its mesh](../images/columns/net.webp)<br>
**`sample_net_mouth_diameter`, `sample_net_length`, `sample_net_mesh_size`**<br>Opening and length in cm, mesh in µm
</div>
<div markdown>
![A sieve: small organisms go through, large ones stay](../images/columns/sieve.webp)<br>
**`sample_sieve_mesh_size`**<br>In µm
</div>
<div markdown>
![A net under a boat, with its minimum and maximum depth](../images/columns/depth.webp)<br>
**`sample_depth_min`, `sample_depth_max`**<br>From the surface, in m
</div>
</div>

### Place and time

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A globe with the latitude from the equator and the longitude from Greenwich](../images/columns/latlon.webp)<br>
**`object_lat`, `object_lon`**<br>In decimal degrees
</div>
<div markdown>
![A calendar and a clock with the values in the table](../images/columns/datetime.webp)<br>
**`object_date`, `object_time`**<br>When you sampled, in UTC. The dashboard writes `2026-06-12`, with hyphens, and `0941`: hours and minutes, no colon
</div>
<div markdown>
![The path of a net from where it went in to where it came out](../images/columns/tow.webp)<br>
**`object_lat_end`, `object_lon_end`, `object_date_end`, `object_time_end`**<br>Where and when the net came out. Horizontal nets only
</div>
<div markdown>
![Sampling, acquisition and segmentation on a line](../images/columns/timeline.webp)<br>
**`object_time`, `acq_local_datetime`, `process_datetime`**<br>The three times of the table
</div>
</div>

### Acquisition and processing

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A pile of images](../images/columns/nb_frame.webp)<br>
**`acq_nb_frame`**<br>Number of images really taken
</div>
<div markdown>
![The image and the thickness of the flow cell make a volume](../images/columns/imaged_volume.webp)<br>
**`acq_flowcell_thickness`, `acq_imaged_volume`**<br>Thickness of the flow cell, in µm, and volume seen by the camera, in mL. If you stopped the acquisition early, multiply it by the images really taken ÷ the images asked for
</div>
<div markdown>
![Images side by side in the pumped water, with gaps between them](../images/columns/pumped_volume.webp)<br>
**`acq_pumped_volume`, `acq_interframe_volume`**<br>In mL. The Acquisition page shows the volume between images in µL. For concentrations, use `acq_imaged_volume`
</div>
<div markdown>
![An image with its width and height in pixels](../images/columns/resolution.webp)<br>
**`acq_camera_resolution`**<br>Size of the image, in pixels
</div>
<div markdown>
![The same image, dark, medium and bright](../images/columns/exposure.webp)<br>
**`acq_camera_iso`, `acq_camera_shutter_speed`**<br>Sensitivity, and exposure in µs. This is one image, modified to show the effect
</div>
<div markdown>
![A real image so enlarged that its pixels show](../images/columns/pixel.webp)<br>
**`process_pixel`**<br>Size of a pixel, in µm
</div>
<div markdown>
![An organism after each step of the segmentation](../images/columns/operations.webp)<br>
**`process_1st_operation` to `process_7th_operation`**<br>The steps, in order. By default, the third does nothing. The colours of the first image were balanced, as after a calibration
</div>
</div>

### Position of the object

In pixels, from the top left corner.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the image to the box](../images/columns/box_position.webp)<br>
**`object_bx`, `object_by`**<br>Left and top of the box, in the image
</div>
<div markdown>
![The width and the height of the box](../images/columns/box_pixels.webp)<br>
**`object_bw`, `object_bh`**<br>Width and height of the box
</div>
<div markdown>
![The distances from the left and the top of the image to the centre of the object](../images/columns/centre.webp)<br>
**`object_x`, `object_y`**<br>Centre of the object, in the image
</div>
<div markdown>
![The distances from the left and the top of the box to the centre of the object](../images/columns/local_centroid.webp)<br>
**`object_local_centroid_col`, `object_local_centroid_row`**<br>Centre of the object, in its box
</div>
<div markdown>
![Part of an image: nine objects with their numbers](../images/columns/label.webp)<br>
**`object_label`**<br>Number of the object in the acquisition
</div>
</div>

### Size of the object

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The area with the holes filled](../images/columns/area.webp)<br>
**`object_area`**<br>Area, with the holes filled
</div>
<div markdown>
![The area without the holes](../images/columns/area_exc.webp)<br>
**`object_area_exc`**<br>Area, without the holes
</div>
<div markdown>
![The circle with the same area as the object](../images/columns/equivalent_diameter.webp)<br>
**`object_equivalent_diameter`**<br>Diameter of the circle with the area `area_exc`
</div>
<div markdown>
![The outline and the edges of the holes](../images/columns/perim.webp)<br>
**`object_perim.`**<br>Length of the outline, plus the edges of the holes
</div>
<div markdown>
![The box around the object, with its width and height](../images/columns/box.webp)<br>
**`object_width`, `object_height`, `object_bounding_box_area`**<br>Box around the object, and its area
</div>
<div markdown>
![The area inside a tight outline that has no hollows](../images/columns/convex_area.webp)<br>
**`object_convex_area`**<br>Area inside an elastic band around the object
</div>
<div markdown>
![The ellipse fitted to the object, with its two axes](../images/columns/ellipse.webp)<br>
**`object_major`, `object_minor`**<br>Axes of the fitted ellipse
</div>
<div markdown>
![The angle between the horizontal and the long axis](../images/columns/angle.webp)<br>
**`object_angle`**<br>From the horizontal to the long axis, counterclockwise
</div>
</div>

### Shape of the object

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their circularity, from star to disc](../images/columns/circ.webp)<br>
**`object_circ.`**<br>Area compared with the circle of the same perimeter (dashed). `object_circex` is the same with `area_exc`
</div>
<div markdown>
![Three objects with their elongation, from round to long](../images/columns/elongation.webp)<br>
**`object_elongation`**<br>`major` ÷ `minor`. 1 is round
</div>
<div markdown>
![The same three objects with their eccentricity](../images/columns/eccentricity.webp)<br>
**`object_eccentricity`**<br>Of the fitted ellipse. 0 is a circle, close to 1 is long
</div>
<div markdown>
![Three objects inside their convex outline](../images/columns/solidity.webp)<br>
**`object_solidity`**<br>Share of the convex outline (dashed) that is filled
</div>
<div markdown>
![Three objects inside their box](../images/columns/extent.webp)<br>
**`object_extent`**<br>Share of the box (dashed) that is filled
</div>
<div markdown>
![Three objects with no hole, one hole and two holes](../images/columns/holes.webp)<br>
**`object_%area`**<br>Share of holes, from 0 to 1. It is not a percentage
</div>
<div markdown>
![The same three objects with their Euler number](../images/columns/euler_number.webp)<br>
**`object_euler_number`**<br>Pieces minus holes
</div>
<div markdown>
![Three objects with their perimeter and long axis](../images/columns/perimmajor.webp)<br>
**`object_perimmajor`**<br>`perim.` ÷ `major` (dashed). Arms make it higher
</div>
<div markdown>
![Three objects with their perimeter and area](../images/columns/perimareaexc.webp)<br>
**`object_perimareaexc`**<br>`perim.` ÷ `area_exc`. Thin or small objects have more edge
</div>
</div>

### Colour and sharpness of the object

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects placed on the scale of hues](../images/columns/hue.webp)<br>
**`object_MeanHue`**<br>Mean hue, from 0 to 179. If the object has several colours, the mean can be one that you do not see
</div>
<div markdown>
![Three objects with one or several hues](../images/columns/std_hue.webp)<br>
**`object_StdHue`**<br>Spread of the hue
</div>
<div markdown>
![Three objects placed from grey to vivid](../images/columns/saturation.webp)<br>
**`object_MeanSaturation`**<br>From grey to vivid, 0 to 255
</div>
<div markdown>
![Three objects with an even or a mixed saturation](../images/columns/std_saturation.webp)<br>
**`object_StdSaturation`**<br>Spread of the saturation
</div>
<div markdown>
![Three objects placed from dark to bright](../images/columns/value.webp)<br>
**`object_MeanValue`**<br>From dark to bright, 0 to 255
</div>
<div markdown>
![Three objects with an even or a mixed brightness](../images/columns/std_value.webp)<br>
**`object_StdValue`**<br>Spread of the brightness
</div>
<div markdown>
![The same object, sharp, soft and blurred](../images/columns/sharpness.webp)<br>
**`object_blur_laplacian`**<br>Sharpness: higher is sharper. This is one object, blurred to show the effect
</div>
</div>

The unit and the exact formula of each measurement are in [Measurements](../functionalities/segmentation.md#measurements).

## Identifiers

| Column | With v2026.0.1 | From the next release |
| --- | --- | --- |
| `object_id` | The raw image and the number of the object in this image, from 0: `<image>_<n>`. Unique in the acquisition | The same |
| `acq_id` | The project, the sample and the acquisition, joined by `_`, spaces replaced by `_`: `Bay_survey_Station_4_net_1`. Unique in an EcoTaxa project | The same |
| `sample_id` | The same value as `acq_id` | The project and the sample: `Bay_survey_Station_4` |
| `process_export_version` | Absent | `2` |

These examples are for the project `Bay survey`, the sample `Station 4` and the acquisition `net 1`. The dashboard adds the project in front of the sample, and the sample in front of the acquisition, unless you typed them there yourself. If your own program sends the metadata by [MQTT](mqtt.md#run-an-acquisition), nothing is added in front of the sample, and `sample_id` is written as you sent it, spaces included.

What this changes in EcoTaxa is explained in [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa).

The outline of each object is not in the table: EcoTaxa rejects text fields longer than 250 characters.
