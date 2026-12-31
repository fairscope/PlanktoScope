"""The EcoTaxa table is the one that pandas used to write, byte for byte.

The tables in tests/expected_tables were written from the rows below with pandas 2.3.3, in the way
the export used it. They are the reference: do not write them again with the current code.
"""

import pathlib

import numpy as np
import pytest

from planktoscope.segmenter.ecotaxa import format_table

EXPECTED = pathlib.Path(__file__).parent / "expected_tables"

# What the segmenter reads in metadata.json, and what it adds.
ACQUISITION = {
    "sample_project": "Tara atlantique sud 2021",
    "sample_id": "001",
    "sample_operator": "Zoé",
    "sample_concentrated_sample_volume": 100,
    "sample_total_volume": 0.019,
    "acq_id": "001_1",
    "acq_volume": "37.50",
    "acq_camera_resolution": "4056x3040",
    "acq_camera_shutter_speed": 1,
    "object_date": "20210122",
    "object_lat": "-21.6167",
    "object_depth_min": 0,
    "process_pixel": 0.75,
    "process_1st_operation": {"type": "remove_background", "parameters": {"type": "flat"}},
    "process_3rd_operation": {"type": "no_op", "parameters": {}},
    "process_pixel_applied": True,
}


def _rows(*objects, **acquisition):
    return [
        ACQUISITION
        | acquisition
        | measures
        | {"object_id": f"a_{i}", "img_file_name": f"a_{i}.jpg", "img_rank": 1}
        for i, measures in enumerate(objects)
    ]


CASES = {
    # The types that scikit-image and numpy give to the measures.
    "measures": _rows(
        {
            "object_label": 1,
            "object_width": 21.75,
            "object_bx": np.int64(3566),
            "object_area": np.float64(654.75),
            "object_%area": np.float64(0.07474226804123707),
            "object_euler_number": 0,
            "object_MeanHue": np.float64(82.38316151202748),
        },
        {
            "object_label": 2,
            "object_width": 474.0,
            "object_bx": np.int64(2857),
            "object_area": np.float64(8940.375),
            "object_%area": np.float64(0.0),
            "object_euler_number": -2,
            "object_MeanHue": np.float64(66.0),
        },
    ),
    # Tiny objects have a perimeter of 0, so some ratios are infinite or undefined.
    "tiny_objects": _rows(
        {"object_circ.": np.float64("inf"), "object_elongation": np.float64("nan")},
        {"object_circ.": np.float64(1.5), "object_elongation": np.float64(2.0)},
        {"object_circ.": np.float64("-inf"), "object_elongation": 1},
    ),
    "number_formats": _rows(
        {"object_a": 1e-05, "object_b": 1e16, "object_c": -0.0, "object_d": 2**53 + 1},
        {"object_a": 0.0001, "object_b": 1e15, "object_c": 0.1 + 0.2, "object_d": -(2**63)},
        {"object_a": 5e-324, "object_b": 1.7976931348623157e308, "object_c": 3, "object_d": 0},
    ),
    # Columns that some objects, or all of them, leave empty.
    "empty_values": _rows(
        {"object_threshold": 118, "object_blur": 1.5, "object_note": "", "object_ok": True},
        {"object_blur": None, "object_note": None, "object_ok": None, "object_late": 7},
        {"object_threshold": 121, "object_blur": 3.0, "object_note": "x", "object_late": "y"},
        sample_ship=None,
        object_lat=float("nan"),
        acq_comment="",
    ),
    # Text that needs quotes, and text that looks like a number or like no value.
    "text": _rows(
        {"object_note": 'a "quoted" word', "object_code": "007", "object_mixed": 1},
        {"object_note": "a\ttab", "object_code": "1e5", "object_mixed": 2.5},
        {"object_note": "two\nlines\n", "object_code": "nan", "object_mixed": "three"},
        {"object_note": "µm, 'é', 🦠", "object_code": "NA", "object_mixed": False},
        sample_project='Port "A"\tsud',
        acq_list=[1, 2.5, "x"],
    ),
}


@pytest.mark.parametrize("case", CASES)
def test_table_is_the_one_pandas_wrote(case):
    expected = (EXPECTED / f"ecotaxa_table_{case}.tsv").read_bytes()

    assert format_table(CASES[case]).encode("utf-8") == expected
