"""Pixel-size handling, exercised through the real segmentation code.

These tests build small synthetic frames and run
``SegmenterProcess._slice_image``. Removing the micrometre-to-pixel minimum
size conversion or the measurement scaling makes them fail.
"""

import multiprocessing
from types import SimpleNamespace

import cv2
import numpy as np
import pytest
from skimage.measure import label, regionprops

from planktoscope.segmenter import SegmenterProcess


class _Client:
    def __init__(self):
        self.messages = []

    def publish(self, topic, payload):
        self.messages.append((topic, payload))


def _run(tmp_path, pixel_size, radius, minimum_esd=5.0):
    data_path = tmp_path / f"data-{pixel_size}-{radius}"
    segmenter = SegmenterProcess(multiprocessing.Event(), str(data_path))
    segmenter._SegmenterProcess__global_metadata = (
        {} if pixel_size is None else {"process_pixel": pixel_size}
    )
    segmenter._SegmenterProcess__process_min_ESD = minimum_esd
    segmenter._SegmenterProcess__working_obj_path = str(data_path / "objects")
    segmenter._SegmenterProcess__working_debug_path = str(data_path / "clean")
    segmenter._SegmenterProcess__save_debug_img = False
    client = _Client()
    segmenter.segmenter_client = SimpleNamespace(client=client)

    image = np.zeros((64, 64, 3), dtype=np.uint8)
    cv2.circle(image, (32, 32), radius, (255, 200, 150), -1)
    mask = image[:, :, 0] > 0
    saved, before_filter = segmenter._slice_image(image, "frame", mask)
    objects = segmenter._SegmenterProcess__global_metadata.get("objects", [])
    return saved, before_filter, objects, segmenter._SegmenterProcess__global_metadata


# radius -> equivalent diameter in pixels: 2.52, 4.07, 6.08, 7.90, 10.16, 11.99
# at 5 micrometres the pixel thresholds are 9.43, 6.67 and 3.73 pixels.
@pytest.mark.parametrize(
    "pixel_size,too_small,big_enough",
    [
        (0.53, 4, 5),
        (0.75, 3, 4),
        (1.34, 1, 2),
    ],
)
def test_minimum_size_is_applied_in_micrometres(tmp_path, pixel_size, too_small, big_enough):
    saved, before_filter, _, _ = _run(tmp_path, pixel_size, too_small)

    assert (saved, before_filter) == (0, 1)

    saved, before_filter, objects, metadata = _run(tmp_path, pixel_size, big_enough)

    assert (saved, before_filter) == (1, 1)
    assert len(objects) == 1
    values = objects[0]["metadata"]
    raw = regionprops(label(_mask(big_enough)))[0]
    assert values["equivalent_diameter"] == pytest.approx(raw.equivalent_diameter_area * pixel_size)
    assert values["area"] == pytest.approx(raw.area * pixel_size**2)
    assert values["equivalent_diameter"] >= 5.0
    assert metadata["process_pixel_applied"] is True


@pytest.mark.parametrize("pixel_size", [0.53, 0.75, 1.34])
def test_twenty_micrometres_is_applied_in_micrometres(tmp_path, pixel_size):
    saved, before_filter, objects, _ = _run(tmp_path, pixel_size, 24, minimum_esd=20.0)

    assert (saved, before_filter) == (1, 1)
    assert objects[0]["metadata"]["equivalent_diameter"] >= 20.0


def test_missing_process_pixel_falls_back_to_pixels(tmp_path):
    saved, before_filter, objects, metadata = _run(tmp_path, None, 4)

    assert (saved, before_filter) == (1, 1)
    raw = regionprops(label(_mask(4)))[0]
    values = objects[0]["metadata"]
    assert values["equivalent_diameter"] == pytest.approx(raw.equivalent_diameter_area)
    assert values["area"] == pytest.approx(raw.area)
    assert "process_pixel_applied" not in metadata


def _mask(radius):
    image = np.zeros((64, 64), dtype=np.uint8)
    cv2.circle(image, (32, 32), radius, 255, -1)
    return image > 0
