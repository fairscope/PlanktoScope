"""What the images of a check say, before an acquisition."""

import json
import subprocess
import sys

import cv2
import numpy as np
import pytest

from planktoscope.segmenter import operations, sample_check

HEIGHT, WIDTH = 760, 1014  # a quarter of the real ones
PIXEL = 3.0  # µm, so that the objects have their usual size


def picture(discs, level=230, blur=0.0, colour=(1.0, 1.0, 1.0), seed=0):
    """Dark discs of radius `r` at (x, y), on a light background with the noise of a camera."""
    image = np.full((HEIGHT, WIDTH, 3), 255, np.uint8)
    for x, y, r in discs:
        cv2.circle(image, (x, y), r, (70, 90, 80), -1)
        cv2.circle(image, (x + 3, y - 2), max(2, r // 3), (30, 40, 30), -1)
    if blur:
        image = cv2.GaussianBlur(image, (0, 0), blur)
    noise = np.random.default_rng(seed).normal(0, 1.5, image.shape)
    return (image * (level / 255) * np.array(colour) + noise).clip(0, 255).astype(np.uint8)


def scattered(seed, count=12):
    places = np.random.default_rng(seed)
    grid = [(x, y) for x in range(80, WIDTH - 60, 110) for y in range(90, HEIGHT - 80, 100)]
    chosen = places.permutation(len(grid))[:count]
    return [
        (grid[i][0] + int(shift[0]), grid[i][1] + int(shift[1]), int(places.integers(12, 20)))
        for i, shift in zip(chosen, places.integers(-28, 28, (count, 2)), strict=True)
    ]


def look(images, pixel=PIXEL):
    check = sample_check.Check(pixel)
    said = [check.take(image) for image in images]
    measured = [one for answer in said for one in answer["measured"]]
    return measured, said[-1].get("background")


def test_nothing_is_said_before_three_images():
    check = sample_check.Check(PIXEL)
    images = [picture(scattered(n), seed=n) for n in range(4)]
    said = [check.take(image) for image in images]
    assert said[:2] == [{"measured": []}] * 2
    assert [len(one["measured"]) for one in said] == [0, 0, 3, 1]


def test_a_good_sample():
    measured, background = look([picture(scattered(n), seed=n) for n in range(6)])
    assert [one["objects"] for one in measured] == [12] * 6
    assert all(one["sharp"] >= 70 for one in measured)
    assert background["level"] == pytest.approx(230, abs=3)
    assert background["tint"] < 5
    assert (background["edge"], background["stays"], background["still"]) == ("good", 0, False)


def test_clear_water_has_nothing_to_be_sharp():
    measured, background = look([picture([], seed=n) for n in range(4)])
    assert measured == [{"objects": 0, "kept": None, "sharp": None}] * 4
    assert background["still"] is False, "nothing in view cannot be seen to move"


def test_the_same_objects_in_every_image_do_not_move():
    _, background = look([picture(scattered(1), seed=n) for n in range(5)])
    assert background["still"] is True
    assert background["stays"] >= 10


def test_what_is_stuck_is_seen_behind_what_moves():
    dirt = [(200, 380, 18), (520, 380, 18), (830, 390, 18)]
    _, background = look([picture([*dirt, *scattered(n, 8)], seed=n) for n in range(8)])
    assert background["still"] is False
    assert background["stays"] == 3


def test_the_side_of_the_flow_cell():
    images = [picture(scattered(n), seed=n) for n in range(4)]
    for image in images:
        image[: HEIGHT // 12] //= 3
    assert look(images)[1]["edge"] == "alert"


def test_the_light_and_the_colour_of_the_background():
    _, dark = look([picture(scattered(n), level=150, seed=n) for n in range(4)])
    assert dark["level"] == pytest.approx(150, abs=3)
    _, blue = look([picture(scattered(n), colour=(1, 0.9, 0.85), seed=n) for n in range(4)])
    assert blue["tint"] == pytest.approx(15, abs=2)


def test_a_pixel_that_is_not_known():
    measured, _ = look([picture(scattered(n), seed=n) for n in range(3)], pixel=None)
    assert all(one["objects"] >= 10 for one in measured)


def test_the_program_answers_each_image_with_a_line(tmp_path):
    lines = [json.dumps({"pixel": PIXEL})]
    for n in range(4):
        path = tmp_path / f"{n}.jpg"
        cv2.imwrite(str(path), picture(scattered(n), seed=n))
        lines.append(json.dumps({"image": str(path)}))
    program = [sys.executable, "-m", "planktoscope.segmenter.sample_check"]
    ended = subprocess.run(program, input="\n".join(lines), capture_output=True, text=True)
    assert ended.returncode == 0, ended.stderr
    said = [json.loads(line) for line in ended.stdout.splitlines()]
    assert [len(one["measured"]) for one in said] == [0, 0, 3, 1]


def test_a_file_that_is_not_an_image_ends_the_program():
    program = [sys.executable, "-m", "planktoscope.segmenter.sample_check"]
    ended = subprocess.run(
        program, input='{}\n{"image": "/no.jpg"}\n', capture_output=True, text=True
    )
    assert ended.returncode != 0 and ended.stdout == ""


def test_what_the_segmentation_will_keep_is_counted_too():
    images = [picture([(200, 200, 14), (500, 300, 5), (800, 500, 5)], seed=n) for n in range(3)]
    images[1] = picture([(300, 200, 14), (600, 300, 5), (700, 500, 5)], seed=1)
    images[2] = picture([(400, 400, 14), (200, 600, 5), (900, 300, 5)], seed=2)

    def seen(pixel, keep_from):
        check = sample_check.Check(pixel, keep_from)
        # As it is sent: the numbers of numpy cannot be
        said = json.loads(json.dumps([check.take(image) for image in images][-1]))["measured"]
        return [(one["objects"], one["kept"]) for one in said]

    # discs of 84 and 30 µm
    assert seen(PIXEL, 50) == [(3, 1)] * 3
    assert seen(PIXEL, 10) == [(3, 3)] * 3
    assert seen(PIXEL, None) == [(3, None)] * 3
    # Without the size of a pixel, no size in µm can be told
    assert seen(None, 50) == [(1, None)] * 3


@pytest.mark.parametrize(("blur", "sharp"), [(0, True), (8, False), (16, False)])
def test_what_is_far_out_of_focus_is_not_sharp(blur, sharp):
    """Its score alone rises again: what is left in it is the grain of the camera."""
    measured, _ = look([picture(scattered(n), seed=n, blur=blur) for n in range(6)])
    assert all((one["sharp"] >= 70) if sharp else (one["sharp"] in (0, None)) for one in measured)


def test_an_object_far_out_of_focus_keeps_the_score_that_is_exported():
    image = picture([(100, 100, 40)], blur=16)[40:160, 40:160]
    mask = np.ones(image.shape[:2], bool)
    assert operations.calculate_blur(image, mask=mask) >= sample_check.SHARP
    assert operations.is_soft(image, mask)
    assert sample_check.focus(image, mask) == 0
