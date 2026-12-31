"""The flat correction of a full-size frame does not need gigabytes (#269).

It gives the same bytes as the correction of the whole frame at once.
"""

import tracemalloc

import cv2
import numpy as np
import pytest
import skimage.exposure

from planktoscope.segmenter import SegmenterProcess, divide_by_flat

FULL_FRAME = (3040, 4056, 3)
MIB = 2**20


def _whole_frame(image, flat):
    """The correction as it was before #269, on the whole frame."""
    with np.errstate(divide="ignore", invalid="ignore"):
        ratio = image / flat
        ratio[0][0] = [0, 0, 0]
        return skimage.exposure.rescale_intensity(ratio, in_range=(0, 1.04), out_range="uint8")


# One row, less than one block, exactly one, one more, and several blocks.
@pytest.mark.parametrize("height", [1, 100, 128, 129, 700])
def test_same_bytes_as_the_whole_frame(height):
    rng = np.random.default_rng(height)
    image = rng.integers(0, 256, (height, 301, 3), dtype=np.uint8)
    flat = rng.integers(1, 256, (height, 301, 3), dtype=np.uint8)
    corrected = divide_by_flat(image, flat)
    assert corrected.dtype == np.uint8
    assert np.array_equal(corrected, _whole_frame(image, flat))


def test_every_pair_of_values_gives_the_same_byte():
    values = np.arange(256, dtype=np.uint8)
    # 256 pixel values by 256 flat values, a black flat included, below a first row
    # that takes the black pixel.
    image = np.repeat(np.insert(values, 0, 0)[:, None, None], 256, axis=1).repeat(3, axis=2)
    flat = np.repeat(values[None, :, None], 257, axis=0).repeat(3, axis=2)
    assert np.array_equal(divide_by_flat(image, flat), _whole_frame(image, flat))


def _peak_mib(function, *args):
    tracemalloc.start()
    try:
        function(*args)
        return tracemalloc.get_traced_memory()[1] / MIB
    finally:
        tracemalloc.stop()


def test_a_full_frame_is_corrected_in_little_memory():
    image = np.full(FULL_FRAME, 180, dtype=np.uint8)
    flat = np.full(FULL_FRAME, 200, dtype=np.uint8)
    # The corrected frame itself is 35 MiB; the whole-frame version took over 1100.
    assert _peak_mib(divide_by_flat, image, flat) < 120


def test_the_flat_holds_each_image_once(tmp_path):
    shape = (760, 1014, 3)
    rng = np.random.default_rng(0)
    images = [rng.integers(0, 256, shape, dtype=np.uint8) for _ in range(9)]
    names = [f"{i}.png" for i in range(9)]
    for name, image in zip(names, images):
        cv2.imwrite(str(tmp_path / name), image)
    segmenter = SegmenterProcess(None, str(tmp_path / "data"))
    result = []
    peak = _peak_mib(lambda: result.append(segmenter._calculate_flat(names, 9, str(tmp_path))))
    assert np.array_equal(result[0], np.sort(np.stack(images), axis=0)[4])
    # Nine images, the one being read and the flat. Building the array from a
    # list of images took eighteen.
    assert peak < 12 * images[0].nbytes / MIB
    # The flat is kept for the whole run: it must not keep the nine images too.
    assert result[0].base is None
