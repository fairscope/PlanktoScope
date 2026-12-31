"""A run of 11 to 19 images is segmented also when an early image holds many objects."""

import cv2
import numpy as np

from tests.test_no_object_run import _acquisition, _run


def test_a_short_run_whose_flat_is_calculated_again(tmp_path):
    asked = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
    for k in range(3, 12):
        frame = np.full((240, 240, 3), 200, dtype=np.uint8)
        # More than 20 objects above the average: the flat is calculated again after it.
        discs = 36 if k == 5 else 1
        for n in range(discs):
            place = (24 + 36 * (n % 6), 24 + 36 * (n // 6))
            cv2.circle(frame, place, 12, (40, 40, 40), thickness=cv2.FILLED)
        cv2.imwrite(str(asked / f"frame_{k:02}.jpg"), frame)
    assert _run(tmp_path, [asked]) == {"status": "Done"}
