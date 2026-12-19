# Get your data out

!!! tip "In short"

    - **For EcoTaxa**: on **Validation**, click the download icon (**Download .zip**) of the acquisition, then import the zip into your EcoTaxa project.
    - **Everything else**: open [http://192.168.4.1/ps/data/browse/](http://192.168.4.1/ps/data/browse/) (or `/ps/data/browse/` on the address you use) and download files or folders.

    Deleting on the PlanktoScope cannot be undone: copy first.

This page says where your PlanktoScope keeps its data, how to copy them to your computer, and how to load an acquisition into [EcoTaxa](https://ecotaxa.obs-vlfr.fr/), the web application where plankton images are sorted and identified. It is written for the 2026 software.

## Copy your data to your computer

**One acquisition, for EcoTaxa.** On **Validation**, the download icon (**Download .zip**) of an acquisition downloads its EcoTaxa zip. That is all you need for EcoTaxa.

**Raw images and everything else.** The file browser of the PlanktoScope is at `/ps/data/browse/` on the address you use, for example `http://192.168.4.1/ps/data/browse/`. You can open folders, and download files or whole folders. It needs no password.

Large copies are much faster over a cable than over the Wi-Fi of the PlanktoScope (see [Connect to your PlanktoScope](connect.md)).

**Many files at once.** An SFTP program copies whole folders and can resume a copy that stopped.
Connect it to the address of your PlanktoScope with the protocol SFTP, port 22 and the [system login](../reference/software/architecture.md#log-in-to-the-system), then open `/home/pi/data`.

## Where the data are

Everything is under `/home/pi/data/` on the PlanktoScope, which is what the file browser shows:

```text
/home/pi/data/
├── img/                       raw images, one folder per acquisition
│   └── 2026-06-12/            sampling date, from the Metadata page
│       └── <sample>/          sample id, spaces become _
│           └── <acquisition>/ acquisition id, spaces become _
│               ├── 2026-06-12_09-41-07-123456.jpg   one image, named by its UTC time
│               ├── metadata.json
│               ├── integrity.check
│               └── done.txt   present once the acquisition is segmented
├── objects/                   objects found by the segmentation, same folders as img/
│   └── 2026-06-12/<sample>/<acquisition>/
│       ├── <image>_<n>.jpg    one image per object
│       └── ecotaxa_<sample>_<acquisition>.tsv
├── clean/                     working images of the segmentation, same folders as img/
└── export/
    └── ecotaxa/               one zip per acquisition, ready for EcoTaxa
        └── ecotaxa_<sample>_<acquisition>.zip
```

| File | What it holds |
| --- | --- |
| Raw image (`.jpg`) | One image of the flow cell, 4056 × 3040 pixels. |
| `metadata.json` | What you entered on the Metadata and Acquisition pages, and the camera settings. `acq_nb_frame` is the number of images really taken; `interrupted` is `true` if the acquisition was stopped. |
| `integrity.check` | Each file of the acquisition with its size in bytes and its SHA-1 checksum, so you can check a copy. |
| `clean/` | For each raw image, the corrected image and the masks; for each acquisition, `flat_color.jpg`, the background that the quality panels of Validation use. |
| EcoTaxa zip | The object images and one table. See [Exported metadata](../reference/software/interfaces/exported-metadata.md). |

In folder and file names, spaces become `_`. Two acquisitions cannot share the same sampling date, sample id and acquisition id: the second one is refused.

## Free space

The **Storage** card of the home page shows how full the storage is. To free space, copy what you want to keep, then delete on the PlanktoScope:

| Button | Page | What is erased |
| --- | --- | --- |
| Bin icon (**Delete segmentation**), then **Confirm Reset** | **Validation** | The objects, the working images and the EcoTaxa zip of the acquisition. Its raw images stay, so you can segment it again. |
| Bin icon (**Delete acquisition**), then **Delete permanently** | **Segmentation** | The raw images of the acquisition and their metadata. |

Neither can be undone.

## Times in your data

- The **sampling date and time** are the ones you typed on the Metadata page. They are in UTC.
- The names of the image files come from the clock of the PlanktoScope, in UTC. The column `acq_local_datetime` of the export is the same clock in the time zone of the PlanktoScope, without a time zone mark. On a PlanktoScope v3.0, a battery keeps this clock when the instrument is unplugged. Check the date of your first images if the PlanktoScope has been unplugged for long.

## Load an acquisition into EcoTaxa

1. Download the EcoTaxa zip of the acquisition, as above.
2. Import it into your EcoTaxa project. EcoTaxa's own help explains accounts, projects and imports: see [About EcoTaxa](https://ecotaxa.obs-vlfr.fr/gui/about/) and the help pages inside the application. The [PlanktoScope protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) also has a chapter on EcoTaxa.
3. When the import is done, check that the number of objects is the number shown on **Validation**, and that the sample is the right one.

If EcoTaxa refuses the import, the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) lists three causes:

| Cause | What to do |
| --- | --- |
| The acquisition was already imported | Nothing, it is already there |
| The zip has no `.tsv` file: the segmentation did not finish | Segment the acquisition again |
| The zip holds several zips | Import one acquisition at a time, with the zip as the PlanktoScope made it |

When you ask EcoTaxa to predict the categories, untick the columns that say where the object was in the image, not what it is: `bx`, `by`, `bw`, `bh`, `x`, `y`, `label`, `local_centroid_col`, `local_centroid_row`.
These are the names that EcoTaxa shows; in the `.tsv` file, each one starts with `object_`.
The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) explains the settings of the project, the prediction and the validation (steps 15 and 16).
It also gives the calculation that turns the counts into concentrations, from the volumes you entered on the Metadata page (step 18).

### Samples and acquisitions in EcoTaxa

| Column of the table | With v2026.0.1 | From the next release |
| --- | --- | --- |
| `sample_id` | The sample and the acquisition, joined by `_`: `Station_4_net_1` | The sample id as typed: `Station 4` |
| `acq_id` | The sample and the acquisition, joined by `_`: `Station_4_net_1` | The same |
| `process_export_version` | Absent | `2` |

With v2026.0.1, each acquisition is therefore a sample of its own in EcoTaxa. From the next release, several acquisitions of the same sample land in one EcoTaxa sample: use a different sample id for each real sample, so that two samples do not merge.

The name of the zip also changes with the next release: any character of the sample and acquisition ids other than ASCII letters, digits, `.`, `_` and `-` becomes `_`, and a short code is then added at the end so that two names stay distinct. Until then, avoid such characters, `/` above all, in the **Sample ID** and the **Acquisition ID**.

The column `process_pixel` holds the size of a pixel in µm, set by the magnification. Every size of the table, in µm, was computed with it.
