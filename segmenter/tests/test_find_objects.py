"""The objects of a mask are those of scikit-image, in the same order, with the same measures."""

import cv2
import numpy as np
import pytest
import skimage.measure

from planktoscope.segmenter import find_objects

MEASURES = (
    "area",
    "area_bbox",
    "area_convex",
    "area_filled",
    "axis_major_length",
    "axis_minor_length",
    "centroid",
    "eccentricity",
    "equivalent_diameter_area",
    "euler_number",
    "extent",
    "orientation",
    "perimeter",
    "solidity",
)


def _by_scikit_image(mask, min_diameter):
    regions = skimage.measure.regionprops(skimage.measure.label(mask))
    return [r for r in regions if r.equivalent_diameter_area >= min_diameter], len(regions)


def _assert_same_objects(mask, min_diameter):
    objects, total = find_objects(mask, min_diameter)
    regions, expected_total = _by_scikit_image(mask, min_diameter)
    assert total == expected_total
    assert [found.bbox for found in objects] == [region.bbox for region in regions]
    for found, region in zip(objects, regions):
        assert found.slice == region.slice
        assert np.array_equal(found.region.image, region.image)
        assert np.array_equal(found.region.image_filled, region.image_filled)
        for measure in MEASURES:
            # The same number, to the last bit.
            assert getattr(found.region, measure) == getattr(region, measure), measure


# From specks that touch by their corners to large groups full of holes.
@pytest.mark.filterwarnings("ignore")  # convex hull of an object one pixel wide
@pytest.mark.parametrize("min_diameter", [0, 3, 12])
@pytest.mark.parametrize("smoothing", [1, 3, 9])
@pytest.mark.parametrize("level", [110, 127, 140])
def test_same_objects_as_scikit_image(level, smoothing, min_diameter):
    rng = np.random.default_rng(smoothing)
    noise = rng.integers(0, 256, (90, 130), dtype=np.uint8)
    smooth = cv2.normalize(
        cv2.GaussianBlur(noise, (smoothing, smoothing), 0), None, 0, 255, cv2.NORM_MINMAX
    )
    _assert_same_objects(np.where(smooth > level, 255, 0).astype(np.uint8), min_diameter)


def test_an_object_inside_of_another_is_its_own_object():
    mask = np.zeros((60, 60), dtype=np.uint8)
    cv2.circle(mask, (30, 30), 25, 255, 3)
    cv2.circle(mask, (30, 30), 14, 255, 3)
    cv2.circle(mask, (30, 30), 4, 255, -1)
    assert len(find_objects(mask, 0)[0]) == 3
    _assert_same_objects(mask, 0)


def test_objects_on_the_edges_of_the_frame():
    mask = np.zeros((40, 50), dtype=np.uint8)
    mask[:5, :7] = mask[-6:, -4:] = mask[:, 25] = 255
    _assert_same_objects(mask, 0)


def test_masks_with_nothing_or_everything():
    empty = np.zeros((20, 30), dtype=np.uint8)
    assert find_objects(empty, 0) == ([], 0)
    _assert_same_objects(empty + 255, 0)
