"""The absorbance of an object, from its pixels to the EcoTaxa table."""

import zipfile

import cv2
import numpy as np
import pytest

from planktoscope.segmenter import SegmenterProcess, divide_by_flat
from planktoscope.segmenter.operations import mean_absorbance
from tests.ecotaxa_table import read_table
from tests.test_no_object_run import _acquisition, _RecordingMqtt

# One level of 255 is 0.002 at the background and 0.02 at a tenth of it.
ROUNDING = 0.02


def _corrected(pixels, background=200):
    """One row of BGR pixels in front of an even background, divided by the flat."""
    # The first pixel is the black one that divide_by_flat() adds.
    image = np.array([[(background,) * 3, *pixels]], dtype=np.uint8)
    corrected = divide_by_flat(image, np.full_like(image, background))
    return corrected[:, 1:]


def _absorbance(pixels, **options):
    corrected = _corrected(pixels, **options)
    return mean_absorbance(corrected, np.ones(corrected.shape[:2], dtype=bool))


def test_the_background_absorbs_nothing():
    assert _absorbance([(200, 200, 200)]) == pytest.approx([0, 0, 0], abs=0.002)


def test_known_values_in_the_order_blue_green_red():
    # A tenth, a half and all of the background: log10(10), log10(2), log10(1)
    assert _absorbance([(20, 100, 200)]) == pytest.approx([1, 0.30103, 0], abs=ROUNDING)


def test_the_brightness_of_the_background_does_not_count():
    dim = _absorbance([(50, 100, 80)], background=160)
    bright = _absorbance([(75, 150, 120)], background=240)
    assert dim == pytest.approx(bright, abs=0.005)


def test_two_layers_absorb_twice_as_much():
    one = _absorbance([(100, 160, 200)])  # 0.5 and 0.8 of the background
    two = _absorbance([(50, 128, 200)])  # 0.25 and 0.64
    assert two == pytest.approx(2 * one, abs=ROUNDING)


def test_clear_pixels_keep_the_proportions():
    alone = _absorbance([(60, 120, 180)])
    with_water = _absorbance([(60, 120, 180), (200, 200, 200)])
    assert with_water == pytest.approx(alone / 2, abs=0.002)


def test_a_black_pixel_has_a_finite_absorbance():
    assert _absorbance([(0, 0, 0)]) == pytest.approx([2.39] * 3, abs=0.01)


def test_pixels_out_of_the_mask_are_ignored():
    corrected = _corrected([(20, 100, 200), (0, 0, 0)])
    mask = np.array([[True, False]])
    assert mean_absorbance(corrected, mask) == pytest.approx([1, 0.30103, 0], abs=ROUNDING)


def test_the_table_holds_the_three_columns(tmp_path):
    folder = _acquisition(tmp_path, "TEST_COLOUR", with_object=False)
    for k in range(3):
        frame = np.full((240, 240, 3), 200, dtype=np.uint8)
        # Blue, green, red: a yellow-brown disc, that stops the blue most.
        cv2.circle(frame, (60 + 60 * k, 120), 30, (50, 100, 160), thickness=cv2.FILLED)
        cv2.imwrite(str(folder / f"frame_{k}.png"), frame)
        # Same name as the raw image, without the losses of JPEG
        (folder / f"frame_{k}.png").rename(folder / f"frame_{k}.jpg")
    segmenter = SegmenterProcess(None, str(tmp_path))
    settings = {"recursive": False, "ecotaxa": True, "keep": True, "process_id": 1}
    segmenter.segmenter_client = _RecordingMqtt(
        {"action": "segment", "path": [str(folder)], "settings": settings}
    )
    segmenter.treat_message()

    (archive,) = (tmp_path / "export" / "ecotaxa").glob("*.zip")
    with zipfile.ZipFile(archive) as z:
        (name,) = [n for n in z.namelist() if n.endswith(".tsv")]
        with z.open(name) as file:
            types, rows = read_table(file)
    names = [f"object_MeanAbsorbance{colour}" for colour in ("Red", "Green", "Blue")]
    columns = list(types)
    after = columns.index("object_StdValue") + 1
    assert columns[after : after + 3] == names
    assert [types[n] for n in names] == ["[f]"] * 3
    assert len(rows) == 3
    for row in rows:
        red, green, blue = (float(row[n]) for n in names)
        # The outline takes in a ring of water: the values are lower, not their proportions.
        assert 0.4 < blue < 0.602
        assert green / blue == pytest.approx(0.5, abs=0.03)
        assert red / blue == pytest.approx(0.161, abs=0.03)
