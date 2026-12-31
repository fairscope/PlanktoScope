"""The images keep the bytes that Pillow gave them, whichever library writes them."""

import io

import cv2
import numpy as np
import PIL.Image
import pytest

from planktoscope.segmenter import encode_jpeg


def _pillow(image):
    if image.ndim == 3:
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    file = io.BytesIO()
    PIL.Image.fromarray(image).save(file, "JPEG")
    return file.getvalue()


# Odd sizes, smaller than one JPEG block, exactly one, and several.
@pytest.mark.parametrize("shape", [(1, 1), (7, 9), (8, 8), (16, 16), (33, 47), (301, 299)])
def test_same_file_as_pillow(shape):
    rng = np.random.default_rng(shape[0])
    noise = rng.integers(0, 256, (*shape, 3), dtype=np.uint8)
    smooth = cv2.GaussianBlur(noise, (9, 9), 3)
    for image in (
        noise,
        smooth,
        noise[:, :, 0].copy(),
        smooth[:, :, 1].copy(),
        noise[:, :, 0] > 127,
    ):
        assert encode_jpeg(image) == _pillow(image)


def test_an_image_that_cannot_be_written_is_an_error():
    with pytest.raises((ValueError, cv2.error)):
        encode_jpeg(np.empty((0, 5, 3), dtype=np.uint8))
