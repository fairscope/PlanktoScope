"""The flat is the middle of the sorted stack of images, however it is found."""

import numpy as np
import pytest

from planktoscope.segmenter import median_image


# As many images as a short run may give, and heights around one block of rows.
@pytest.mark.parametrize("count", range(1, 11))
@pytest.mark.parametrize("height", [1, 16, 37])
def test_same_values_as_the_sorted_stack(count, height):
    rng = np.random.default_rng(count)
    # Few different values, so that many are equal.
    images = rng.integers(0, 12, (count, height, 53, 3), dtype=np.uint8)
    before = images.copy()
    median = median_image(images)
    assert median.dtype == np.uint8
    assert np.array_equal(median, np.sort(images, axis=0)[count // 2])
    assert np.array_equal(images, before)
