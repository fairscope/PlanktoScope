# Exported metadata

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    The **Download .zip** button of the Validation page gives one zip file per acquisition, ready to load into [EcoTaxa](https://ecotaxa.obs-vlfr.fr/). It holds one image per object and one table with one line per object. To load it, see [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa).

In this table, the PlanktoScope writes how large each object is, what shape and what colours it has, and where and when the sample was taken. This page describes its columns, one by one.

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
| `img_` | Image file | `img_file_name`, the JPEG of the object; `img_rank`, always `1`: there is one image per object |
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

Take care not to mix the two kinds of tables in one analysis, because their columns have the same names.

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

## The columns, one by one

The objects in the pictures of position, size, shape, colour and sharpness come from one real PlanktoScope image. The small organisms in the volumes, dilution and sieve drawings were imaged by FairScope with a PlanktoScope V2.6, in a sample of the Calanque d'En-Vau (France, 22 October 2024); those in the other drawings come from other PlanktoScope images. The numbers under the pictures are examples, to compare one object with another. The picture that the software saves for each object is cut closer: its box, plus 10 pixels on each side.

A column that is calculated has its formula. In the formulas:

- a name such as `area` is the column `object_area` of the same object,
- `p` is the size of a pixel, `process_pixel`, in µm. Without a valid pixel size, `p` is 1 and the results are in pixels.

The same measurements are in one table in [Measurements](../functionalities/segmentation.md#measurements).

### Sample

#### sample_filtered_volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A large volume of water filtered into a small jar](../images/columns/volumes.webp)
</div>
<div markdown>
Water that went through the net. You type it: [Compute the filtered volume](../../../operation/sample-collection.md#compute-the-filtered-volume) explains how to find it.

**Unit:** L
</div>
</div>

#### sample_collected_volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A large volume of water filtered into a small jar](../images/columns/volumes.webp)
</div>
<div markdown>
Volume of the sample that you kept, after the net. You type it.

**Unit:** mL
</div>
</div>

#### sample_concentration_factor

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same organisms in twice the water, the same water and half the water](../images/columns/dilution.webp)
</div>
<div markdown>
What you did to the sample afterwards: diluted or concentrated. You type it.

**Unit:** none
</div>
</div>

#### sample_net_mouth_diameter

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A plankton net with its opening, its length and its mesh](../images/columns/net.webp)
</div>
<div markdown>
Diameter of the opening of the net. You type it.

**Unit:** cm
</div>
</div>

#### sample_net_length

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A plankton net with its opening, its length and its mesh](../images/columns/net.webp)
</div>
<div markdown>
Length of the net. You type it.

**Unit:** cm
</div>
</div>

#### sample_net_mesh_size

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A plankton net with its opening, its length and its mesh](../images/columns/net.webp)
</div>
<div markdown>
Size of the mesh of the net. You type it.

**Unit:** µm
</div>
</div>

#### sample_sieve_mesh_size

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A sieve: small organisms go through, large ones stay](../images/columns/sieve.webp)
</div>
<div markdown>
Size of the mesh of the sieve. You type it.

**Unit:** µm
</div>
</div>

#### sample_depth_min

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A net under a boat, with its minimum and maximum depth](../images/columns/depth.webp)
</div>
<div markdown>
Smallest depth of the sampling, from the surface. You type it.

**Unit:** m
</div>
</div>

#### sample_depth_max

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A net under a boat, with its minimum and maximum depth](../images/columns/depth.webp)
</div>
<div markdown>
Largest depth of the sampling, from the surface. You type it.

**Unit:** m
</div>
</div>

### Place and time

#### object_lat

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A globe with the latitude from the equator and the longitude from Greenwich](../images/columns/latlon.webp)
</div>
<div markdown>
Latitude, from the equator. South is negative.

**Unit:** decimal degrees
</div>
</div>

#### object_lon

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A globe with the latitude from the equator and the longitude from Greenwich](../images/columns/latlon.webp)
</div>
<div markdown>
Longitude, from Greenwich. West is negative.

**Unit:** decimal degrees
</div>
</div>

#### object_date

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A calendar and a clock with the values in the table](../images/columns/datetime.webp)
</div>
<div markdown>
Day when you sampled, in UTC. The dashboard writes `2026-06-12`, with hyphens.
</div>
</div>

#### object_time

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A calendar and a clock with the values in the table](../images/columns/datetime.webp)
</div>
<div markdown>
Time when you sampled, in UTC. The dashboard writes `0941`: hours and minutes, no colon.
</div>
</div>

#### object_lat_end

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The path of a net from where it went in to where it came out](../images/columns/tow.webp)
</div>
<div markdown>
Latitude where the net came out. Horizontal nets only.

**Unit:** decimal degrees
</div>
</div>

#### object_lon_end

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The path of a net from where it went in to where it came out](../images/columns/tow.webp)
</div>
<div markdown>
Longitude where the net came out. Horizontal nets only.

**Unit:** decimal degrees
</div>
</div>

#### object_date_end

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The path of a net from where it went in to where it came out](../images/columns/tow.webp)
</div>
<div markdown>
Day when the net came out, in UTC. Horizontal nets only.
</div>
</div>

#### object_time_end

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The path of a net from where it went in to where it came out](../images/columns/tow.webp)
</div>
<div markdown>
Time when the net came out, in UTC. Horizontal nets only.
</div>
</div>

#### acq_local_datetime

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sampling, acquisition and segmentation on a line](../images/columns/timeline.webp)
</div>
<div markdown>
Time of the acquisition, in the time zone of the PlanktoScope.
</div>
</div>

#### process_datetime

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sampling, acquisition and segmentation on a line](../images/columns/timeline.webp)
</div>
<div markdown>
Time of the segmentation, in UTC.
</div>
</div>

### Acquisition and processing

#### acq_nb_frame

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A pile of images](../images/columns/nb_frame.webp)
</div>
<div markdown>
Number of images really taken.
</div>
</div>

#### acq_flowcell_thickness

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The image and the thickness of the flow cell make a volume](../images/columns/imaged_volume.webp)
</div>
<div markdown>
Thickness of the flow cell.

**Unit:** µm
</div>
</div>

#### acq_imaged_volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The image and the thickness of the flow cell make a volume](../images/columns/imaged_volume.webp)
</div>
<div markdown>
Volume seen by the camera, for the number of images asked for.

**Formula:** `image width × p × image height × p × acq_flowcell_thickness × images asked for / 10¹²`

**Unit:** mL. The width and the height of the image are in pixels, and 10¹² µm³ make 1 mL

If you stopped the acquisition early, multiply it by the images really taken ÷ the images asked for.
</div>
</div>

#### acq_interframe_volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Images side by side in the pumped water, with gaps between them](../images/columns/pumped_volume.webp)
</div>
<div markdown>
Volume pumped between two images.

**Unit:** mL. The Acquisition page shows it in µL
</div>
</div>

#### acq_pumped_volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Images side by side in the pumped water, with gaps between them](../images/columns/pumped_volume.webp)
</div>
<div markdown>
Volume pumped, for the number of images asked for.

**Formula:** `acq_interframe_volume × images asked for`

**Unit:** mL

For concentrations, use `acq_imaged_volume`.
</div>
</div>

#### acq_camera_resolution

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![An image with its width and height in pixels](../images/columns/resolution.webp)
</div>
<div markdown>
Width and height of the image.

**Unit:** pixels
</div>
</div>

#### acq_camera_iso

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same image, dark, medium and bright](../images/columns/exposure.webp)
</div>
<div markdown>
Sensitivity of the camera. The picture is one image, modified to show the effect.
</div>
</div>

#### acq_camera_shutter_speed

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same image, dark, medium and bright](../images/columns/exposure.webp)
</div>
<div markdown>
Exposure time. The picture is one image, modified to show the effect.

**Unit:** µs
</div>
</div>

#### process_pixel

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A real image so enlarged that its pixels show](../images/columns/pixel.webp)
</div>
<div markdown>
Size of a pixel: the `p` of the formulas.

**Unit:** µm
</div>
</div>

#### process_1st_operation

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![An organism after each step of the segmentation](../images/columns/operations.webp)
</div>
<div markdown>
First step of the segmentation. The next ones are in `process_2nd_operation` to `process_7th_operation`, in order. By default, the third does nothing. The colours of the first image were balanced, as after a calibration.
</div>
</div>

### Position of the object

All the positions are in pixels, from the top left corner.

#### object_bx

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the image to the box](../images/columns/box_position.webp)
</div>
<div markdown>
Left side of the box, in the image.

**Unit:** pixels
</div>
</div>

#### object_by

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the image to the box](../images/columns/box_position.webp)
</div>
<div markdown>
Top of the box, in the image.

**Unit:** pixels
</div>
</div>

#### object_bw

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The width and the height of the box](../images/columns/box_pixels.webp)
</div>
<div markdown>
Width of the box.

**Unit:** pixels
</div>
</div>

#### object_bh

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The width and the height of the box](../images/columns/box_pixels.webp)
</div>
<div markdown>
Height of the box.

**Unit:** pixels
</div>
</div>

#### object_x

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the image to the centre of the object](../images/columns/centre.webp)
</div>
<div markdown>
Centre of the object, from the left of the image.

**Formula:** `mean of the column numbers of the pixels of the object`

**Unit:** pixels

The holes are left out.
</div>
</div>

#### object_y

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the image to the centre of the object](../images/columns/centre.webp)
</div>
<div markdown>
Centre of the object, from the top of the image.

**Formula:** `mean of the row numbers of the pixels of the object`

**Unit:** pixels

The holes are left out.
</div>
</div>

#### object_local_centroid_col

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the box to the centre of the object](../images/columns/local_centroid.webp)
</div>
<div markdown>
Centre of the object, from the left of its box.

**Formula:** `x - bx`

**Unit:** pixels
</div>
</div>

#### object_local_centroid_row

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The distances from the left and the top of the box to the centre of the object](../images/columns/local_centroid.webp)
</div>
<div markdown>
Centre of the object, from the top of its box.

**Formula:** `y - by`

**Unit:** pixels
</div>
</div>

#### object_label

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Part of an image: nine objects with their numbers](../images/columns/label.webp)
</div>
<div markdown>
Number of the object in the acquisition. It keeps counting from one image to the next.
</div>
</div>

### Size of the object

#### object_area

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The area with the holes filled](../images/columns/area.webp)
</div>
<div markdown>
Area, with the holes filled.

**Formula:** `number of pixels, holes filled × p²`

**Unit:** µm²
</div>
</div>

#### object_area_exc

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The area without the holes](../images/columns/area_exc.webp)
</div>
<div markdown>
Area, without the holes.

**Formula:** `number of pixels, without the holes × p²`

**Unit:** µm²
</div>
</div>

#### object_equivalent_diameter

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The circle with the same area as the object](../images/columns/equivalent_diameter.webp)
</div>
<div markdown>
Diameter of the circle with the area `area_exc`.

**Formula:** `√(4 × area_exc / π)`

**Unit:** µm
</div>
</div>

#### object_perim.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The outline and the edges of the holes](../images/columns/perim.webp)
</div>
<div markdown>
Length of the outline, plus the edges of the holes.

**Formula:** `(n₁ + √2 × n₂ + (1 + √2) / 2 × n₃) × p`

**Unit:** µm

The formula adds up the pixels of the edge, those that touch the outside or a hole by one side. `n₁` counts those where the edge goes straight, `n₂` those where it goes diagonally, and `n₃` those where it goes from one to the other. See [perimeter in scikit-image](https://scikit-image.org/docs/0.25.x/api/skimage.measure.html#skimage.measure.perimeter).
</div>
</div>

#### object_width

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The box around the object, with its width and height](../images/columns/box.webp)
</div>
<div markdown>
Width of the box around the object.

**Formula:** `bw × p`

**Unit:** µm
</div>
</div>

#### object_height

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The box around the object, with its width and height](../images/columns/box.webp)
</div>
<div markdown>
Height of the box around the object.

**Formula:** `bh × p`

**Unit:** µm
</div>
</div>

#### object_bounding_box_area

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The box around the object, with its width and height](../images/columns/box.webp)
</div>
<div markdown>
Area of the box around the object.

**Formula:** `width × height`

**Unit:** µm²
</div>
</div>

#### object_convex_area

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The area inside a tight outline that has no hollows](../images/columns/convex_area.webp)
</div>
<div markdown>
Area inside an elastic band around the object.

**Formula:** `number of pixels inside the convex outline × p²`

**Unit:** µm²
</div>
</div>

#### object_major

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The ellipse fitted to the object, with its two axes](../images/columns/ellipse.webp)
</div>
<div markdown>
Long axis of the fitted ellipse.

**Formula:** `√(8 × (Sxx + Syy + R)) × p`

**Unit:** µm

The ellipse is the one whose pixels are spread like those of the object, without the holes. `Sxx` and `Syy` are the variances of the column and row numbers of these pixels, `Sxy` is their covariance, and `R = √((Sxx - Syy)² + 4 × Sxy²)`.
</div>
</div>

#### object_minor

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The ellipse fitted to the object, with its two axes](../images/columns/ellipse.webp)
</div>
<div markdown>
Short axis of the fitted ellipse.

**Formula:** `√(8 × (Sxx + Syy - R)) × p`

**Unit:** µm

`Sxx`, `Syy` and `R` are those of [`object_major`](#object_major).
</div>
</div>

#### object_angle

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The angle between the horizontal and the long axis](../images/columns/angle.webp)
</div>
<div markdown>
From the horizontal to the long axis, counterclockwise.

**Formula:** `½ × atan2(-2 × Sxy, Sxx - Syy)`

**Unit:** degrees, from 0 to 180. Add 180 when the formula gives a negative angle

`Sxx`, `Syy` and `Sxy` are those of [`object_major`](#object_major). The row numbers go down the image, hence the minus sign.
</div>
</div>

### Shape of the object

These columns have no unit, except `object_perimareaexc`.

#### object_circ.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their circularity, from star to disc](../images/columns/circ.webp)
</div>
<div markdown>
Area compared with the circle of the same perimeter (dashed), with the holes filled.

**Formula:** `4π × area / perim.²`

High for a round object, low for a long or irregular one. The perimeter of a shape made of pixels is approximate: a disc does not give exactly 1, and a very small object can give more than 1.
</div>
</div>

#### object_circex

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their circularity, from star to disc](../images/columns/circ.webp)
</div>
<div markdown>
The same as `object_circ.`, without the holes. The numbers of the picture are those of `object_circ.`

**Formula:** `4π × area_exc / perim.²`
</div>
</div>

#### object_elongation

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their elongation, from round to long](../images/columns/elongation.webp)
</div>
<div markdown>
How long the object is. 1 is round.

**Formula:** `major / minor`
</div>
</div>

#### object_eccentricity

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same three objects with their eccentricity](../images/columns/eccentricity.webp)
</div>
<div markdown>
Eccentricity of the fitted ellipse. 0 is a circle, close to 1 is long.

**Formula:** `√(1 - (minor / major)²)`
</div>
</div>

#### object_solidity

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects inside their convex outline](../images/columns/solidity.webp)
</div>
<div markdown>
Share of the convex outline (dashed) that is filled.

**Formula:** `area_exc / convex_area`
</div>
</div>

#### object_extent

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects inside their box](../images/columns/extent.webp)
</div>
<div markdown>
Share of the box (dashed) that is filled.

**Formula:** `area_exc / bounding_box_area`
</div>
</div>

#### object_%area

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with no hole, one hole and two holes](../images/columns/holes.webp)
</div>
<div markdown>
Share of holes, from 0 to 1. It is not a percentage.

**Formula:** `1 - area_exc / area`
</div>
</div>

#### object_euler_number

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same three objects with their Euler number](../images/columns/euler_number.webp)
</div>
<div markdown>
Pieces minus holes. An object is always one piece.

**Formula:** `1 - number of holes`
</div>
</div>

#### object_perimmajor

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their perimeter and long axis](../images/columns/perimmajor.webp)
</div>
<div markdown>
Perimeter compared with the long axis (dashed). Arms make it higher.

**Formula:** `perim. / major`
</div>
</div>

#### object_perimareaexc

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with their perimeter and area](../images/columns/perimareaexc.webp)
</div>
<div markdown>
Perimeter compared with the area. Thin or small objects have more edge.

**Formula:** `perim. / area_exc`

**Unit:** 1/µm
</div>
</div>

### Colour and sharpness of the object

The colours are those of the corrected image, in the hue, saturation, value system of [OpenCV](https://docs.opencv.org/4.x/de/d25/imgproc_color_conversions.html#color_convert_rgb_hsv). The means and the spreads are taken over the `N` pixels of the object, holes filled.

#### object_MeanHue

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects placed on the scale of hues](../images/columns/hue.webp)
</div>
<div markdown>
Mean hue, from 0 to 179.

**Formula:** `Σ hue / N`

Hue is a circle: 0 and 179 are both red. This is a plain average, so a red object with pixels on both sides of 0 can get the mean of a green or blue one. Do not read it alone as the colour of the object.
</div>
</div>

#### object_StdHue

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with one or several hues](../images/columns/std_hue.webp)
</div>
<div markdown>
Spread of the hue.

**Formula:** `√(Σ (hue - MeanHue)² / N)`

It is high too for a red object with pixels on both sides of 0.
</div>
</div>

#### object_MeanSaturation

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects placed from grey to vivid](../images/columns/saturation.webp)
</div>
<div markdown>
From grey to vivid, 0 to 255.

**Formula:** `Σ saturation / N`
</div>
</div>

#### object_StdSaturation

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with an even or a mixed saturation](../images/columns/std_saturation.webp)
</div>
<div markdown>
Spread of the saturation.

**Formula:** `√(Σ (saturation - MeanSaturation)² / N)`
</div>
</div>

#### object_MeanValue

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects placed from dark to bright](../images/columns/value.webp)
</div>
<div markdown>
From dark to bright, 0 to 255. The value of a pixel is the highest of its red, green and blue.

**Formula:** `Σ value / N`
</div>
</div>

#### object_StdValue

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Three objects with an even or a mixed brightness](../images/columns/std_value.webp)
</div>
<div markdown>
Spread of the brightness.

**Formula:** `√(Σ (value - MeanValue)² / N)`
</div>
</div>

#### object_blur_laplacian

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 24px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The same object, sharp, soft and blurred](../images/columns/sharpness.webp)
</div>
<div markdown>
Sharpness: higher is sharper. This is one object, blurred to show the effect.

**Formula:** `Σ L² / Σ (Gx² + Gy²)`

The sums are taken in grey levels, over the object, holes filled, and one pixel around it. `L` is the [Laplacian](https://docs.opencv.org/4.x/d4/d86/group__imgproc__filter.html#gad78703e4c8fe703d479c1860d76429e6), `Gx` and `Gy` are the horizontal and vertical [Sobel](https://docs.opencv.org/4.x/d4/d86/group__imgproc__filter.html#gacea54f142e81b6758cb6f375ce782c8d) gradients, all three with a size of 3 pixels. The cell is empty when the object has no edge to measure.
</div>
</div>

#### object_threshold

Grey level, from 0 to 255, used to find the objects of this image: darker pixels belong to an object. It is computed for each image with the [triangle method](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html#gae8a4a146d1ca78c626a53577199e9c57).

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
