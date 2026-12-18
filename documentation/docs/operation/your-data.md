# Get your data out

!!! tip "In short"

    - **For EcoTaxa**: on **Validation**, click **Download .zip** next to the acquisition, then import the zip into your EcoTaxa project.
    - **Everything else**: open [http://192.168.4.1/ps/data/browse/](http://192.168.4.1/ps/data/browse/) (or `/ps/data/browse/` on the address you use) and download files or folders.
    
    Deleting an acquisition on the PlanktoScope cannot be undone: copy it first.

This page says where your PlanktoScope keeps its data, how to copy them to your computer, and how to load an acquisition into [EcoTaxa](https://ecotaxa.obs-vlfr.fr/), the web application where plankton images are sorted and identified. It is written for the 2026 software.

## Where the data are

Everything is under `/home/pi/data/` on the PlanktoScope:

```text
/home/pi/data/
├── img/                       raw images, one folder per acquisition
│   └── 2026-06-12/            sampling date, from the Metadata page
│       └── <sample>/          sample id, spaces become _
│           └── <acquisition>/ acquisition id, spaces become _
│               ├── 2026-06-12_09-41-07-123456.jpg   one image, named by its UTC time
│               ├── metadata.json
│               └── integrity.check
├── objects/                   objects found by the segmentation
└── export/
    └── ecotaxa/               one zip per acquisition, ready for EcoTaxa
        └── ecotaxa_<sample>_<acquisition>.zip
```

- `metadata.json` holds what you entered on the Metadata page and the settings of the acquisition.
- `integrity.check` lists each file with its size in bytes and its SHA-1 checksum, so you can check a copy.
- In folder and file names, spaces become `_`. In the EcoTaxa zip name, any character other than ASCII letters, digits, `.`, `_` and `-` also becomes `_`, and a short code is then added at the end so that two names stay distinct.

## Copy your data to your computer

**One acquisition, for EcoTaxa.** On **Validation**, the **Download .zip** button of an acquisition downloads its EcoTaxa zip. That is all you need for EcoTaxa.

**Raw images and everything else.** The file browser of the PlanktoScope is at `/ps/data/browse/` on the address you use, for example `http://192.168.4.1/ps/data/browse/`. You can open folders, and download files or whole folders.

Large copies are much faster over a cable than over the Wi-Fi of the PlanktoScope (see [Connect to your PlanktoScope](connect.md)).

## Free space

Deleting an acquisition on **Segmentation** or **Validation** erases it from the PlanktoScope for good. Copy what you want to keep first.

## Times in your data

- The **sampling date and time** are the ones you typed on the Metadata page. They are in UTC.
- The names of the image files come from the clock of the PlanktoScope, in UTC. The column `acq_local_datetime` of the export is the same clock in local time, without a time zone. On a PlanktoScope v3.0, a battery keeps this clock when the instrument is unplugged. Check the date shown by the PlanktoScope before an acquisition if it has been unplugged for long.

## Load an acquisition into EcoTaxa

1. Download the EcoTaxa zip of the acquisition, as above.
2. Import it into your EcoTaxa project. EcoTaxa's own help explains accounts, projects and imports: see [About EcoTaxa](https://ecotaxa.obs-vlfr.fr/gui/about/) and the help pages inside the application. The [PlanktoScope protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) also has a chapter on EcoTaxa.
3. When the import is done, check that the number of objects is the number shown on **Validation**, and that the sample is the right one.

In the table inside the zip:

| Column | Holds | Example |
| --- | --- | --- |
| `sample_id` | The sample id of the acquisition, as recorded in its `metadata.json` | `Station 4` |
| `acq_id` | The sample and the acquisition, joined by `_` | `Station_4_net_1` |
| `process_pixel` | The size of a pixel, in µm, set by the magnification | `0.75` |

Several acquisitions of the same sample land in one EcoTaxa sample. Use a different sample name for each real sample, so that two samples do not merge.

Archives made by earlier software, up to and including v2026.0.0-beta.1 and the [v2026.0.1 release](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1), put `<sample>_<acquisition>` in `sample_id` too: in EcoTaxa, each of their acquisitions became a sample of its own. The column `process_export_version` tells them apart: it is `2` in the new archives, and absent in the old ones.

