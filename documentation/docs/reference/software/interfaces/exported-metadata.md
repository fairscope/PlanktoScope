# Exported metadata

The **Download .zip** button of the Validation page gives one zip file per acquisition, ready to load into [EcoTaxa](https://ecotaxa.obs-vlfr.fr/). This page describes what is in it. To load it, see [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa).

## Content of the zip

- One JPEG image per object found by the segmenter, named after the object.
- One table, `ecotaxa_<sample>_<acquisition>.tsv`, with one line per object.

## Format of the table

The table follows the EcoTaxa import format:

- Columns are separated by tabs; the file is in UTF-8.
- Line 1 holds the column names.
- Line 2 holds the type of each column: `[f]` for numbers, `[t]` for text.
- Each next line describes one object.

The metadata of the acquisition (sample, acquisition, process) are repeated on every line.

## Columns

Each column name starts with the level it describes.

| Prefix | Level | Main columns |
| --- | --- | --- |
| `img_` | Image file | `img_file_name`, the JPEG of the object; `img_rank`, always `1` |
| `object_` | One object | `object_id`; where and when the sample was taken: `object_date`, `object_time` (UTC), `object_lat`, `object_lon`, and their `_end` versions, `object_depth_min`, `object_depth_max`; then the measurements of the object |
| `acq_` | The acquisition | `acq_id`, `acq_instrument`, camera settings, number of images, volumes |
| `sample_` | The sample | `sample_id`, `sample_project`, operator, sampling gear and its settings |
| `process_` | The segmentation | `process_id`, `process_pixel` (size of a pixel, in µm), `process_export_version` |

The measurements of each object (area, equivalent diameter, ellipse, perimeter, bounding box, convex hull, centroid, colour) are described in [Image segmentation](../functionalities/segmentation.md#metadata-calculation). In the table, each one is prefixed with `object_`.

## Identifiers

| Column | Content | Example |
| --- | --- | --- |
| `sample_id` | The sample, as typed on the Metadata page | `Station 4` |
| `acq_id` | The sample and the acquisition, joined by `_`, spaces replaced by `_`. Unique in an EcoTaxa project. | `Station_4_net_1` |
| `object_id` | The object, unique in the acquisition | |

`process_export_version` is `2` since the change of `sample_id` described in [Get your data out](../../../operation/your-data.md#load-an-acquisition-into-ecotaxa). Archives from v2026.0.1 and earlier do not have this column.

The object outlines are not in the table: EcoTaxa rejects text fields longer than 250 characters.
