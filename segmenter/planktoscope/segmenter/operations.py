# Copyright (C) 2021 Romain Bazile
#
# This file is part of the PlanktoScope software.
#
# PlanktoScope is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version.
#
# PlanktoScope is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with PlanktoScope.  If not, see <http://www.gnu.org/licenses/>.

"""The steps that find the objects of an image, and what is measured in their pixels."""

import cv2
import numpy as np
from loguru import logger

__mask_to_remove = None
__last_threshold_value = None


def get_last_threshold_value():
    """The threshold of the last simple_threshold()."""
    return __last_threshold_value


def simple_threshold(img):
    """A mask of the points darker than the background: the triangle method finds the threshold."""
    global __last_threshold_value

    logger.debug("Simple threshold calc")
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    ret, mask = cv2.threshold(img_gray, 127, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_TRIANGLE)

    __last_threshold_value = float(ret)
    logger.info(f"Threshold value used was {ret}")
    logger.success("Simple threshold is done")
    return mask


def erode(mask):
    logger.info("Erode calc")

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 2))
    mask_erode = cv2.erode(mask, kernel)

    logger.success("Erode calc")
    return mask_erode


def dilate(mask):
    logger.info("Dilate calc")

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (8, 8))
    mask_dilate = cv2.dilate(mask, kernel)

    logger.success("Dilate calc")
    return mask_dilate


def close(mask):
    logger.info("Close calc")

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (8, 8))
    mask_close = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

    logger.success("Close calc")
    return mask_close


def erode2(mask):
    logger.info("Erode calc 2")

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (8, 8))
    mask_erode_2 = cv2.erode(mask, kernel)

    logger.success("Erode calc 2")
    return mask_erode_2


def remove_previous_mask(mask):
    """Take out of the mask what was already in the one before."""
    global __mask_to_remove
    if __mask_to_remove is not None:
        mask_and = mask & __mask_to_remove
        mask_final = mask - mask_and
        logger.success("Done removing the previous mask")
        __mask_to_remove = mask
        return mask_final
    else:
        logger.debug("First mask")
        __mask_to_remove = mask
        return __mask_to_remove


def no_op(mask):
    """The step that takes the place of remove_previous_mask() when it is not wanted."""
    return mask


def reset_previous_mask():
    global __mask_to_remove
    __mask_to_remove = None


def calculate_blur(img, mask=None):
    """How sharp an object is, higher being sharper; None when it has no edge.

    The energy of the Laplacian over that of the gradient, on the edges of the object: about
    1/sigma² for an edge blurred by a Gaussian of width sigma. Both sums run over the same pixels,
    so it depends neither on the size of the object nor on its contrast, unlike the variance of the
    Laplacian (Pertuz et al. 2013).

    Args:
        img: the object in its box, in colour (BGR) or in grey
        mask: its pixels, for the background in the corners of the box to be left out
    """
    if img is None or img.size == 0 or img.ndim < 2:
        return None

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
    gray = gray.astype(np.float32)

    lap = cv2.Laplacian(gray, cv2.CV_32F, ksize=3)
    grad_x = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
    grad_y = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
    grad_sq = grad_x * grad_x + grad_y * grad_y

    if mask is not None and mask.shape == gray.shape:
        # One pixel more, to have the whole edge
        band = cv2.dilate(mask.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
        lap = lap[band]
        grad_sq = grad_sq[band]

    edge_energy = float(grad_sq.sum())
    if edge_energy <= 1e-6:
        return None  # no edges -> focus is undefined for this object
    return float((lap * lap).sum() / edge_energy)


# Windows of 15 pixels, where the grey changes by 15 levels at least: the grain of the camera, and
# the ghost of what is far out of focus, change by less.
_EDGE_WINDOW = np.ones((15, 15), np.uint8)
_EDGE_FROM = 15
# Set on the images that a PlanktoScope v3 took at 21 heights around the focus, and on usual ones
_SOFT_BELOW = 0.115


def is_soft(img, mask):
    """Whether an object is far out of focus, whatever calculate_blur() says of it.

    calculate_blur() falls as an image gets blurred, then rises: what is left in a very blurred
    object is the grain of the camera, which is sharp. The slope of its edges goes on falling: it
    is the part of the height of an edge that one pixel climbs.

    Args:
        img: the object in its box, in colour (BGR)
        mask: its pixels
    """
    gray = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.5)
    grad_x = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3) / 8
    grad_y = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3) / 8
    height = cv2.dilate(gray, _EDGE_WINDOW) - cv2.erode(gray, _EDGE_WINDOW)
    band = cv2.dilate(mask.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    edges = band & (height >= _EDGE_FROM)
    if np.count_nonzero(edges) < 10:
        return True
    slopes = np.hypot(grad_x[edges], grad_y[edges]) / height[edges]
    return bool(np.percentile(slopes, 90) < _SOFT_BELOW)


# A pixel as clear as the background, once the image is divided by the flat: divide_by_flat()
# writes 255 for 1.04 times the background.
_BACKGROUND_LEVEL = 255 / 1.04
# Absorbance of each of the 256 levels. A black pixel counts as level 1: its own is infinite.
_ABSORBANCE = np.log10(_BACKGROUND_LEVEL / np.maximum(np.arange(256), 1))


def mean_absorbance(bgr_img, mask):
    """Mean absorbance of an object in the blue, the green and the red channel.

    The absorbance of a pixel is -log10(pixel / background): 0 where the object is as clear as the
    background, 1 where a tenth of its level is left. These are the levels of the image, which the
    camera does not make proportional to the light.
    It is the mean of the absorbances, not the absorbance of the mean colour: clear pixels inside of
    the outline lower the three values alike, and keep their proportions.

    Args:
        bgr_img: image of the object, divided by the flat by divide_by_flat()
        mask: True for the pixels of the object
    """
    return _ABSORBANCE[bgr_img[mask]].mean(axis=0)
