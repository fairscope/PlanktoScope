"""Segmenting several images at the same time gives what one image at a time gives."""

import multiprocessing
import os
import re
import signal
import sys
import time

import cv2
import numpy as np
import pytest

import planktoscope.segmenter
from planktoscope.segmenter import SegmenterProcess, frames_at_once
from tests.test_no_object_run import _acquisition, _RecordingMqtt

FRAMES = 24
# What differs between two runs of the same images: the time and the id of the run.
RUN = re.compile(
    rb"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}|[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f-]{17}"
)


class _Bus(_RecordingMqtt):
    """Keeps every message, and asks to stop when image number `stop_at` starts."""

    def __init__(self, payload, stop_at=None):
        super().__init__(payload)
        self.messages = []
        self.stop_at = stop_at

    def publish(self, topic, payload, qos=0, retain=False):
        super().publish(topic, payload, qos, retain)
        self.messages.append((topic, payload))
        if self.stop_at and f"image {self.stop_at}/" in payload:
            self.msg = {"topic": "segmenter/segment", "payload": {"action": "stop"}}
            self._unread = True


def _frames(folder):
    """Frames with a few discs, and with many in two of them: the flat is calculated again."""
    for path in folder.glob("*.jpg"):
        path.unlink()
    rng = np.random.default_rng(1)
    for k in range(FRAMES):
        frame = np.full((300, 400, 3), 200, dtype=np.uint8)
        for _ in range(60 if k in (6, 15) else 1 + k % 4):
            place = (int(rng.integers(0, 400)), int(rng.integers(0, 300)))
            colour = tuple(int(c) for c in rng.integers(20, 150, 3))
            cv2.circle(frame, place, int(rng.integers(3, 9)), colour, cv2.FILLED)
        frame = cv2.add(frame, rng.integers(0, 6, frame.shape, dtype=np.uint8))
        cv2.imwrite(str(folder / f"frame_{k:02}.jpg"), frame)


def _run(data, monkeypatch, workers, **options):
    monkeypatch.setattr(planktoscope.segmenter, "frames_at_once", lambda: workers)
    # These discs are small, and what makes the flat calculated again is counted from this size.
    monkeypatch.setattr(planktoscope.segmenter, "DENSITY_FROM", 5)
    folder = _acquisition(data, "TEST_1", with_object=False)
    _frames(folder)
    if options.pop("broken", False):
        (folder / "frame_12.jpg").write_bytes(b"not an image")
    settings = {
        "recursive": False,
        "process_id": 1,
        "process_min_ESD": 5,
        "several_at_once": True,
    }
    # It is otherwise kept from one run to the next.
    planktoscope.segmenter.operations.reset_previous_mask()
    segmenter = SegmenterProcess(None, str(data))
    segmenter.segmenter_client = bus = _Bus(
        {
            "action": "segment",
            "path": [str(folder)],
            "settings": settings | options.pop("settings", {}),
        },
        **options,
    )
    segmenter.treat_message()
    files = {
        str(path.relative_to(data)): RUN.sub(b"", path.read_bytes())
        for path in data.rglob("*")
        if path.is_file() and path.suffix != ".zip"
    }
    folders = sorted(str(path.relative_to(data)) for path in data.rglob("*") if path.is_dir())
    return files, folders, [(topic, text.replace(str(data), "")) for topic, text in bus.messages]


@pytest.mark.parametrize(
    "options",
    [
        {},
        {"stop_at": 9},
        {"settings": {"keep": False}},
        {"settings": {"remove_previous_mask": True}},
    ],
    ids=["whole run", "stopped", "without the images of each step", "previous mask removed"],
)
def test_same_files_and_messages_whatever_the_number(tmp_path, monkeypatch, options):
    one = _run(tmp_path / "one", monkeypatch, 1, **options)
    several = _run(tmp_path / "several", monkeypatch, 3, **options)
    assert several == one
    if not options:
        # Else the test does not cover a flat calculated again while images are under way.
        assert sum("flat_color_" in name for name in one[0]) == 2


@pytest.mark.parametrize("asked", [None, False, "yes"])
def test_one_image_at_a_time_unless_several_are_asked(tmp_path, monkeypatch, asked):
    def started(*_):
        raise AssertionError("processes were started")

    monkeypatch.setattr(SegmenterProcess, "_start_workers", started)
    _, _, messages = _run(tmp_path, monkeypatch, 3, settings={"several_at_once": asked})
    assert '"Done"' in messages[-2][1] or '"Done"' in messages[-1][1]


def test_an_image_that_cannot_be_read_ends_the_run_with_its_error(tmp_path, monkeypatch):
    _, _, one = _run(tmp_path / "one", monkeypatch, 1, broken=True)
    _, _, several = _run(tmp_path / "several", monkeypatch, 3, broken=True)
    assert several == one
    assert "An exception was raised during the segmentation" in several[-2][1]
    assert not multiprocessing.active_children()


def test_a_worker_that_dies_ends_the_run_with_an_error(tmp_path, monkeypatch):
    # As in main.py: the processes started here do not stop when they are asked to.
    before = signal.signal(signal.SIGTERM, lambda *_: None)
    try:
        segment = SegmenterProcess._segment_frame

        def die(self, filename):
            if filename == "frame_10.jpg":
                os.kill(os.getpid(), signal.SIGKILL)
            return segment(self, filename)

        monkeypatch.setattr(SegmenterProcess, "_segment_frame", die)
        files, _, messages = _run(tmp_path, monkeypatch, 3)
    finally:
        signal.signal(signal.SIGTERM, before)
    assert "An exception was raised during the segmentation" in messages[-2][1]
    assert not any(name.endswith("done.txt") for name in files)
    assert not multiprocessing.active_children()


def _segment_and_hang(data, pids):
    """In a process of its own: a run whose workers never finish."""

    def hang(self, filename):
        pids.put(os.getpid())
        time.sleep(60)

    # As in main.py: the processes started here do not stop when they are asked to.
    signal.signal(signal.SIGTERM, lambda *_: None)
    with pytest.MonkeyPatch.context() as monkeypatch:
        monkeypatch.setattr(SegmenterProcess, "_segment_frame", hang)
        _run(data, monkeypatch, 3)


def _alive(pid):
    try:
        with open(f"/proc/{pid}/stat") as file:
            return file.read().rsplit(")", 1)[1].split()[0] != "Z"
    except (FileNotFoundError, ProcessLookupError):
        return False


@pytest.mark.skipif(not sys.platform.startswith("linux"), reason="asks the Linux kernel")
def test_the_workers_die_with_the_segmenter(tmp_path):
    context = multiprocessing.get_context("fork")
    pids = context.Queue()
    segmenter = context.Process(target=_segment_and_hang, args=(tmp_path, pids))
    segmenter.start()
    workers = [pids.get(timeout=30) for _ in range(3)]
    segmenter.kill()
    segmenter.join()
    try:
        end = time.monotonic() + 5
        while any(map(_alive, workers)) and time.monotonic() < end:
            time.sleep(0.05)
        assert not any(map(_alive, workers))
    finally:
        for pid in filter(_alive, workers):
            os.kill(pid, signal.SIGKILL)


@pytest.mark.parametrize(
    "free, cores, expected", [(8000, 4, 4), (1300, 4, 2), (100, 4, 1), (8000, 1, 1)]
)
def test_as_many_images_as_the_cores_and_the_memory_allow(monkeypatch, free, cores, expected):
    monkeypatch.setattr("os.process_cpu_count", lambda: cores)
    assert frames_at_once(free) == expected


def test_the_free_memory_is_read_from_the_system():
    assert frames_at_once() >= 1
