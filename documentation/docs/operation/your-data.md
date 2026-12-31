# Get your data out

Your images stay on the PlanktoScope until you delete them to make room. Deleting cannot be undone, so copy them first.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

## Copy your data to your computer

### For EcoTaxa: one zip per acquisition

![The Validation page: 1 the Open button, 2 the download icon](images/first-acquisition/validation.webp)

On **Validation**, click the download icon (**2**, **Download .zip**) of the acquisition. The zip holds everything that [EcoTaxa](#load-an-acquisition-into-ecotaxa) needs.

### Raw images and everything else: the file browser

Open [http://192.168.4.1/ps/data/browse/](http://192.168.4.1/ps/data/browse/), or `/ps/data/browse/` on the address you use. It needs no password.

![The file browser, with the four folders clean, export, img and objects](images/your-data/browser-root.webp)

Open the folders, and download files or whole folders with the download icon at the top.

Large copies are much faster over a cable than over the Wi-Fi of the PlanktoScope (see [Connect to your PlanktoScope](connect.md)).

??? tip "Many files at once: use an SFTP program"

    An SFTP program copies whole folders and can resume a copy that stopped.
    Connect it to the address of your PlanktoScope with the protocol SFTP, port 22 and the [system login](../reference/software/architecture.md#log-in-to-the-system), then open `/home/pi/data`.

## Where the data are

![Four folders: img with the raw images, clean with the background and the masks, objects with one image per object, export with the zip for EcoTaxa](images/your-data/folders.webp)

In `img/`, each acquisition has its folder, under the sampling date, then the sample.

![The folder of an acquisition in the file browser: raw images, done.txt, integrity.check, metadata.json](images/your-data/browser-acquisition.webp)

??? info "All the folders and files"

    Everything is under `/home/pi/data/` on the PlanktoScope, which is what the file browser shows:

    ```text
    /home/pi/data/
    ├── img/                       raw images, one folder per acquisition
    │   └── 2026-06-12/            sampling date, from the Metadata page
    │       └── <sample>/          project and sample id, spaces become _
    │           └── <acquisition>/ project, sample and acquisition id
    │               ├── 2026-06-12_09-41-07-318204.jpg   one image, named by its UTC time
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

## Load an acquisition into EcoTaxa

[EcoTaxa](https://ecotaxa.obs-vlfr.fr/) is the web application where plankton images are sorted, and where each organism is given its name.

1. Download the zip of the acquisition from **Validation**.
2. Import it into your EcoTaxa project. For accounts, projects and imports, see [About EcoTaxa](https://ecotaxa.obs-vlfr.fr/gui/about/) and the help pages inside the application. The [PlanktoScope protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) also has a chapter on EcoTaxa.
3. Check that the number of objects is the number shown on **Validation**, and that the sample is the right one.

??? question "EcoTaxa refuses the import"

    The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) lists three causes:

    | Cause | What to do |
    | --- | --- |
    | The acquisition was already imported | Nothing, it is already there |
    | The zip has no `.tsv` file: the segmentation did not finish | Segment the acquisition again |
    | The zip holds several zips | Import one acquisition at a time, with the zip as the PlanktoScope made it |

??? tip "Before you ask EcoTaxa to predict the categories"

    Untick the columns that only say where the object was in the image: `bx`, `by`, `bw`, `bh`, `x`, `y`, `label`, `local_centroid_col`, `local_centroid_row`.
    These are the names that EcoTaxa shows; in the `.tsv` file, each one starts with `object_`.

    The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) explains the settings of the project, the prediction and the validation (steps 15 and 16).
    It also gives the calculation that turns the counts into concentrations, from the volumes you entered on the Metadata page (step 18).

??? info "Samples and acquisitions in EcoTaxa"

    | Column of the table | With v2026.0.1 | From the next release |
    | --- | --- | --- |
    | `sample_id` | The project, the sample and the acquisition: `Bay_survey_Station_4_net_1` | The project and the sample: `Bay_survey_Station_4` |
    | `acq_id` | The project, the sample and the acquisition: `Bay_survey_Station_4_net_1` | The same |
    | `process_export_version` | Absent | `2` |

    With v2026.0.1, each acquisition is therefore a sample of its own in EcoTaxa. From the next release, several acquisitions of the same sample land in one EcoTaxa sample, so use a different sample id for each real sample, or two samples will merge.

    The name of the zip also changes with the next release: any character of the sample and acquisition ids other than ASCII letters, digits, `.`, `_` and `-` becomes `_`, and a short code is then added at the end so that two names stay distinct. Until then, avoid such characters, `/` above all, in the **Sample ID** and the **Acquisition ID**.

    The column `process_pixel` holds the size of a pixel in µm, set by the magnification. Every size of the table, in µm, was computed with it.

## Free space

![The Storage card of the home page, at 65%](images/your-data/storage.webp){ width="320" }

The **Storage** card of the home page shows how full the storage is. To free space, copy what you want to keep, then delete on the PlanktoScope:

| Button | Page | What is erased |
| --- | --- | --- |
| Bin icon (**Delete segmentation**), then **Confirm Reset** | **Validation** | The objects, the working images and the EcoTaxa zip of the acquisition. Its raw images stay, so you can segment it again. |
| Bin icon (**Delete acquisition**), then **Delete permanently** | **Segmentation** | The raw images of the acquisition and their metadata. |

Neither can be undone.

## Times in your data

All times are in **UTC**, the same for every PlanktoScope wherever it sails, except the column `acq_local_datetime`.

??? info "Where each time comes from"

    - The **sampling date and time** are the ones you typed on the Metadata page. They are in UTC.
    - The names of the image files come from the clock of the PlanktoScope, in UTC. The column `acq_local_datetime` of the export is the same clock in the time zone of the PlanktoScope, without a time zone mark. On a PlanktoScope v3.0, a battery keeps this clock when the instrument is unplugged. Check the date of your first images if the PlanktoScope has been unplugged for long.
