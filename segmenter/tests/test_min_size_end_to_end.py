"""The smallest size of an object, in µm, holds at every magnification (#899).

Each test writes a small acquisition (three frames of dark discs on a light ground, and a
metadata.json), gives the segmenter what the page sends, and reads the table of the EcoTaxa archive.
Only the connection to the bus is replaced.
"""

import json
import zipfile

import cv2
import numpy as np
import pytest

from planktoscope.segmenter import SegmenterProcess
from tests.ecotaxa_table import read_table

# µm per pixel of the three magnification presets.
PIXEL_SIZES = [0.53, 0.75, 1.34]

# Disc diameters in pixels. With a minimum of 5 or 20 µm the cut falls between 3.7 px (5 µm at 1.34)
# and 37.7 px (20 µm at 0.53): the steps are fine enough that, in every case, some discs sit between
# "5" or "20" read as µm and the same number read as pixels.
DISC_DIAMETERS = [4.4, 4.6, 4.8, 5, 5.2, 5.5, 6, 6.5, 7, 8, 9, 10, 12, 14, 16, 17, 18, 19, 20, 22]
DISC_DIAMETERS += [24, 26, 28, 30, 32, 34, 36, 40, 44, 50, 56]
LARGEST = max(DISC_DIAMETERS)
# The mask draws an object one to two pixels wider than its disc: the largest
# one (56 px) is measured at 57.7 px.
MASK_GROWTH = 0.05

CELL = 80  # room for one disc
FRAMES = 3  # the smallest count whose median (the flat) is the plain background
FRAME_SHAPE = (FRAMES * CELL, len(DISC_DIAMETERS) * CELL)


class _RecordingMqtt:
    """Delivers one request, the way planktoscope.mqtt.MQTT_Client does, and
    keeps what the segmenter publishes."""

    def __init__(self, payload):
        self.msg = {"topic": "segmenter/segment", "payload": payload}
        self._unread = True
        self.client = self
        self.statuses = []

    def new_message_received(self):
        return self._unread

    def read_message(self):
        self._unread = False

    def publish(self, topic, payload, qos=0, retain=False):
        if topic == "status/segmenter":
            self.statuses.append(json.loads(payload)["status"])


def _write_acquisition(data_dir, pixel_size, **known):
    """One acquisition as the imager leaves it. Frame k holds every disc on its
    own row k, so no pixel is dark in two frames and the flat is clean."""
    acq_dir = data_dir / "img" / "2026-01-01" / "TEST_899" / "TEST_899_A"
    acq_dir.mkdir(parents=True)
    for k in range(FRAMES):
        frame = np.full(FRAME_SHAPE + (3,), 200, dtype=np.uint8)
        for i, diameter in enumerate(DISC_DIAMETERS):
            centre = (i * CELL + CELL // 2, k * CELL + CELL // 2)
            # shift=4: the centre and the radius are given in sixteenths of a pixel
            cv2.circle(
                frame,
                tuple(c * 16 for c in centre),
                round(diameter * 8),
                (40, 40, 40),
                thickness=cv2.FILLED,
                lineType=cv2.LINE_AA,
                shift=4,
            )
        cv2.imwrite(str(acq_dir / f"frame_{k}.jpg"), frame)
    metadata = {
        "sample_project": "TEST",
        "sample_id": "TEST_899",
        "acq_id": "TEST_899_A",
        "acq_camera_resolution": f"{FRAME_SHAPE[1]}x{FRAME_SHAPE[0]}",
    }
    if pixel_size is not None:
        metadata["process_pixel"] = pixel_size
    metadata.update(known)
    (acq_dir / "metadata.json").write_text(json.dumps(metadata))
    return acq_dir


def _segment(data_dir, pixel_size, min_size, **known):
    """Segment a fresh acquisition and return its EcoTaxa table, one row per object.

    `min_size` None: the request does not name it. `known`: more of its metadata.json.
    """
    acq_dir = _write_acquisition(data_dir, pixel_size, **known)
    segmenter = SegmenterProcess(None, str(data_dir))
    segmenter.segmenter_client = _RecordingMqtt(
        {
            "action": "segment",
            "path": [str(acq_dir)],
            "settings": {
                "force": False,
                "recursive": True,
                "ecotaxa": True,
                "keep": True,
                "process_id": 1,
                **({} if min_size is None else {"process_min_ESD": min_size}),
            },
        }
    )
    segmenter.treat_message()
    # treat_message() catches every error: the last status is how a failure shows.
    assert segmenter.segmenter_client.statuses[-1] == "Done"
    archive = data_dir / "export" / "ecotaxa" / "ecotaxa_TEST_899_A.zip"
    with zipfile.ZipFile(archive) as content, content.open("ecotaxa_TEST_899_A.tsv") as table:
        _, rows = read_table(table)
        return rows


def _sizes(table, pixel_size):
    """The exported sizes, once the largest disc, known in pixels, has shown
    their unit: µm with a pixel size of pixel_size, pixels with 1."""
    sizes = np.array([float(row["object_equivalent_diameter"]) for row in table])
    assert sizes.max() == pytest.approx(LARGEST * pixel_size, rel=MASK_GROWTH)
    return sizes


@pytest.mark.parametrize("pixel_size", PIXEL_SIZES)
@pytest.mark.parametrize("min_um", [5, 20])
def test_no_exported_object_is_smaller_than_the_minimum_in_microns(tmp_path, pixel_size, min_um):
    unfiltered = _segment(tmp_path / "unfiltered", pixel_size, min_size=0)
    filtered = _segment(tmp_path / "filtered", pixel_size, min_um)
    every_size = _sizes(unfiltered, pixel_size)
    kept_sizes = _sizes(filtered, pixel_size)

    # The frames can tell the two readings apart: read as pixels, the minimum
    # would cut at min_um * pixel_size µm, and some objects lie between the two.
    low, high = sorted([min_um, min_um * pixel_size])
    assert ((every_size >= low) & (every_size < high)).any()

    assert kept_sizes.min() >= min_um
    # Nothing at or above the minimum is lost either.
    assert sorted(kept_sizes) == pytest.approx(sorted(every_size[every_size >= min_um]))
    # The table names the pixel size its sizes were converted with.
    assert {float(row["process_pixel"]) for row in filtered} == {pixel_size}


def test_without_a_pixel_size_the_minimum_and_the_sizes_are_pixels(tmp_path):
    # What the segmenter does today for an acquisition that carries no
    # process_pixel. Stated, not judged: the table does not say which unit it
    # holds, except by the absence of process_pixel_applied.
    table = _segment(tmp_path, pixel_size=None, min_size=20)
    assert "process_pixel_applied" not in table[0]
    assert 20 <= _sizes(table, pixel_size=1).min() < 22


@pytest.mark.parametrize(
    ("asked", "used"),
    [
        (None, 20),  # the segmenter's own
        (50, 50),  # what the interface proposes for a flow cell of 300 µm
        (12.5, 12.5),  # typed
    ],
)
@pytest.mark.parametrize("known", [{}, {"process_min_ESD": 7}])
def test_the_table_says_the_minimum_that_was_used(tmp_path, asked, used, known):
    table = _segment(tmp_path, 1.34, asked, **known)
    assert {float(row["process_min_ESD"]) for row in table} == {used}


@pytest.mark.parametrize("min_um", [5, 20, 30])
def test_the_density_is_counted_from_the_same_size_whatever_is_kept(tmp_path, min_um):
    every = _segment(tmp_path / "every", 0.75, min_size=0)
    dense = [row for row in every if float(row["object_equivalent_diameter"]) >= 20]
    kept = _segment(tmp_path / "kept", 0.75, min_um)
    [path] = (tmp_path / "kept" / "objects").rglob("density.json")
    assert json.loads(path.read_text()) == {
        "process_datetime": kept[0]["process_datetime"],
        "objects": len(dense),
        "images": FRAMES,
        "soft": [],
    }
    # The table given to EcoTaxa says nothing of it, nor does its archive.
    assert not [name for name in kept[0] if "density" in name]
    [archive] = (tmp_path / "kept").rglob("*.zip")
    with zipfile.ZipFile(archive) as content:
        assert not [name for name in content.namelist() if "density" in name]
