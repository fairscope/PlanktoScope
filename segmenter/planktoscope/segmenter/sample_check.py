"""What the images of a check say of a sample, before its acquisition.

The imager (controller/imager/sample_check) takes a few images, starts this program, and gives it
their paths. They are measured as Results does after an acquisition: the objects by the steps of the
segmentation of this folder, the background by the rules of lib/objects/background.js. So a
sample that is good here is not found bad there. Nothing is written.

A program of its own, that ends with the check: the libraries of the segmentation are not in the
imager, and an instrument that checks nothing holds none of this in memory. One line of JSON each
way. In:

    {"pixel": 0.75, "keep_from": 50}  first, the size of a pixel in µm, or null, and the smallest
                                    object that a segmentation will keep, in µm, or null
    {"image": "/dev/shm/…/1.jpg"}   then each image. It can be deleted once it is answered

Out, for each image, those that are measured now, in order, and what the background says so far:

    {"measured": []}                the background is not known before EARLY images
    {"measured": [{"objects": 16, "kept": 3, "sharp": 88}, …],
     "background": {"level": 230.1, "tint": 1.2, "edge": "good", "stays": 0, "still": false}}

    objects   what its density is judged on: the objects from DENSITY_FROM
    kept      those that the segmentation will keep; null when that is not known
    sharp     how many of them Results calls sharp, in %; null without any
    level     the light of the background, on 0..255
    tint      the colour of the background, in %
    edge      whether the side of the flow cell is in the image: "good", "review" or "alert"
    stays     the dark spots of the background, that are at the same place in every image
    still     there is something in view, and none of it has moved since the first image
"""

import json
import sys
import typing

import cv2
import numpy as np
from loguru import logger

from planktoscope.segmenter import (
    DENSITY_FROM,
    divide_by_flat,
    find_objects,
    median_image,
    operations,
)

# The images are divided by the median of the first ones, so that they are judged at once. The
# background itself is judged on all of them: in a dense sample, three hold objects that overlap.
EARLY = 3
NOISE = 4  # levels: what is under it in a median of so few images is noise

SHARP = 0.176  # SHARP_FROM in lib/objects/measures.js

# lib/objects/background.js: the dark spots
GRID = 320  # points in a line
MARGIN = 0.05  # of the lines, left out at the top and at the bottom
BLUR = 12
DARKER = 12  # levels under what is around
SPOT = 8  # points

# The same: the light along the image
LINES = 80
EDGE = 0.1  # of the lines
DARK_EDGE = 0.94  # of the middle
FALL = 400  # points of the score for a difference of 1
SCORE_GOOD, SCORE_REVIEW = 85, 70

STILL_FROM = 3  # spots that stay, with nothing else in view: fewer can be dirt in clear water

REC709 = (0.0722, 0.7152, 0.2126)  # blue, green, red

Image = np.ndarray[typing.Any, np.dtype[np.uint8]]


def light(image: typing.Any) -> typing.Any:
    return np.dot(image[..., :3].astype(np.float64), REC709)


def smaller(image: Image, width: int, height: int) -> typing.Any:
    return cv2.resize(image, (width, height), interpolation=cv2.INTER_AREA)


def spots(image: Image) -> int:
    """The groups of points that are darker than what is around them."""
    height = max(8, round(GRID * image.shape[0] / image.shape[1]))
    small = smaller(image, GRID, height)
    dark = light(small) < light(cv2.GaussianBlur(small, (0, 0), BLUR)) - DARKER
    margin = int(height * MARGIN)
    inside = dark[margin : height - margin].astype(np.uint8)
    _, _, stats, _ = cv2.connectedComponentsWithStats(inside, connectivity=8)
    return int(np.sum(stats[1:, cv2.CC_STAT_AREA] >= SPOT))


def tint(flat: Image) -> float:
    """The mean saturation, in %."""
    small = smaller(flat, 200, max(8, round(200 * flat.shape[0] / flat.shape[1]))).astype(float)
    most, least = small.max(axis=2), small.min(axis=2)
    return float(np.mean((most - least) / np.maximum(most, 1)) * 100)


def edge(flat: Image) -> str:
    """Whether the first or the last lines are darker than the others: a side of the flow cell."""
    width = max(8, round(LINES * flat.shape[1] / flat.shape[0]))
    lines = light(smaller(flat, width, LINES)).mean(axis=1)
    count = round(LINES * EDGE)
    middle = float(lines[count:-count].mean())
    sides = (float(lines[:count].mean()), float(lines[-count:].mean()))
    if middle <= 0 or min(sides) >= DARK_EDGE * middle:
        return "good"
    score = round(100 - FALL * max(abs(side - middle) for side in sides) / middle)
    if score >= SCORE_GOOD:
        return "good"
    return "review" if score >= SCORE_REVIEW else "alert"


class Seen(typing.NamedTuple):
    scores: list[float | None]  # the focus of each object from DENSITY_FROM
    kept: int | None


def focus(image: Image, mask: typing.Any) -> float | None:
    """The score of an object as Validation counts it (lib/objects/measures.js)."""
    score = operations.calculate_blur(image, mask=mask)
    return 0.0 if score and score >= SHARP and operations.is_soft(image, mask) else score


def objects(image: Image, flat: Image, pixel: float | None, keep_from: float | None = None) -> Seen:
    """What the segmentation would find."""
    clean = divide_by_flat(image, flat)
    mask = operations.simple_threshold(clean)
    for step in (operations.erode, operations.dilate, operations.close, operations.erode2):
        mask = step(mask)
    counted = DENSITY_FROM / pixel if pixel else DENSITY_FROM
    # A size in µm says nothing of an image whose pixels have none
    kept = keep_from / pixel if pixel and keep_from else None
    found, _ = find_objects(mask, counted if kept is None else min(counted, kept))
    sizes = [one.region.equivalent_diameter_area for one in found]
    return Seen(
        [
            focus(clean[one.slice], one.region.filled_image)
            for one, size in zip(found, sizes, strict=True)
            if size >= counted
        ],
        None if kept is None else sum(1 for size in sizes if size >= kept),
    )


def without_noise(flat: Image) -> Image:
    """The median of a few images is noisier than the one of a segmentation, and an image divided
    by it would look sharper. What is really there, such as dirt, is kept as it is."""
    smooth = cv2.GaussianBlur(flat, (0, 0), 3)
    return typing.cast(Image, np.where(cv2.absdiff(flat, smooth) < NOISE, smooth, flat))


class Check:
    def __init__(self, pixel: float | None, keep_from: float | None = None) -> None:
        self._pixel = pixel
        self._keep_from = keep_from
        self._first: list[Image] = []
        self._small: list[Image] = []
        self._flat: Image | None = None
        self._moves = False  # something in view is not in the background

    def take(self, image: Image) -> dict[str, typing.Any]:
        """What this image makes possible to say."""
        width = 2 * GRID
        self._small.append(smaller(image, width, round(width * image.shape[0] / image.shape[1])))
        if self._flat is None:
            self._first.append(image)
            if len(self._first) < EARLY:
                return {"measured": []}
            self._flat = without_noise(median_image(np.stack(self._first)))
            images, self._first = self._first, []
        else:
            images = [image]
        measured = [self._measure(one) for one in images]
        self._moves = self._moves or any(one["objects"] > 0 for one in measured)
        return {"measured": measured, "background": self._background()}

    def _measure(self, image: Image) -> dict[str, typing.Any]:
        assert self._flat is not None
        scores, kept = objects(image, self._flat, self._pixel, self._keep_from)
        known = [score for score in scores if score is not None]
        sharp = sum(score >= SHARP for score in known)
        return {
            "objects": len(scores),
            "kept": kept,
            "sharp": round(100 * sharp / len(known)) if known else None,
        }

    def _background(self) -> dict[str, typing.Any]:
        flat = median_image(np.stack(self._small))
        stays = spots(flat)
        return {
            "level": round(float(light(flat).mean()), 1),
            "tint": round(tint(flat), 1),
            "edge": edge(flat),
            "stays": stays,
            "still": not self._moves and stays >= STILL_FROM,
        }


def main() -> None:
    logger.remove()
    asked = json.loads(sys.stdin.readline() or "{}")
    check = Check(asked.get("pixel"), asked.get("keep_from"))
    for line in sys.stdin:
        path = json.loads(line)["image"]
        image = cv2.imread(path)
        if image is None:
            raise ValueError(f"{path} is not an image")
        print(json.dumps(check.take(typing.cast(Image, image))), flush=True)


if __name__ == "__main__":
    main()
