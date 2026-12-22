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
| `img_` | Image file | `img_file_name`, the JPEG of the object; `img_rank`, always `1` |
| `object_` | One object | `object_id`; where and when the sample was taken: `object_date`, `object_time` (UTC), `object_lat`, `object_lon`, their `_end` versions, `object_depth_min`, `object_depth_max`; then the [measurements](../functionalities/segmentation.md#measurements) of the object |
| `acq_` | The acquisition | `acq_id`, `acq_instrument`, `acq_instrument_serial_number`, camera settings (`acq_camera_resolution`, `acq_camera_iso`, `acq_camera_shutter_speed`), number of images (`acq_nb_frame`), volumes, `acq_local_datetime`, `acq_uuid` |
| `sample_` | The sample | `sample_id`, `sample_project`, `sample_operator`, sampling gear and its settings, `sample_uuid` |
| `process_` | The segmentation | `process_id`, `process_datetime` (UTC), `process_uuid`, `process_pixel` (size of a pixel, in µm), and the seven operations applied, `process_1st_operation` to `process_7th_operation` |

The sample and acquisition columns are what you typed on the [Metadata](../../../operation/user-interface.md#metadata) and [Acquisition](../../../operation/user-interface.md#acquisition) pages. Only the fields shown for your sampling gear are filled.

The measurements of each object are prefixed with `object_`: the area is the column `object_area`.
Lengths are in µm and areas in µm² when the acquisition has a valid pixel size (`process_pixel`); without it, they are in pixels and pixels².
Positions in the image (`object_bx`, `object_by`, `object_bw`, `object_bh`, `object_x`, `object_y`, `object_local_centroid_col`, `object_local_centroid_row`) are always in pixels.

## Identifiers

| Column | With v2026.0.1 | From the next release |
| --- | --- | --- |
| `object_id` | The raw image and the number of the object in this image, from 0: `<image>_<n>`. Unique in the acquisition | The same |
| `acq_id` | The sample and the acquisition, joined by `_`, spaces replaced by `_`: `Station_4_net_1`. Unique in an EcoTaxa project | The same |
| `sample_id` | The same value as `acq_id` | The sample id as typed: `Station 4` |
| `process_export_version` | Absent | `2` |

What this changes in EcoTaxa is explained in [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa).

The outline of each object is not in the table: EcoTaxa rejects text fields longer than 250 characters.
