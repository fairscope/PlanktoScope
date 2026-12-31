"""A run that fails says so in a message that the queue can read.

An error text can hold a double quote or several lines, as OpenCV writes them: the message must
still be JSON, or the queue of the instrument waits for the end of that run for ever.
"""

import contextlib
import json

import pytest

from planktoscope.segmenter import SegmenterProcess
from tests.test_no_object_run import _acquisition, _RecordingMqtt, _run


def test_a_damaged_image_ends_the_run_with_a_readable_error(tmp_path):
    acq_dir = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
    (acq_dir / "frame_1.jpg").write_bytes(b"")
    status = _run(tmp_path, [acq_dir])["status"]
    assert status.startswith("An exception was raised during the segmentation: ")
    assert not list(tmp_path.rglob("done.txt"))


@pytest.mark.parametrize("text", ["two\nlines", 'a "quoted" name', "C:\\path"])
def test_any_error_text_stays_readable(tmp_path, monkeypatch, text):
    def fail(*_args, **_kwargs):
        raise RuntimeError(text)

    monkeypatch.setattr(SegmenterProcess, "segment_path", fail)
    acq_dir = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
    assert text in _run(tmp_path, [acq_dir])["status"]


def test_the_acquisitions_after_a_damaged_one_are_still_segmented(tmp_path):
    damaged = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
    (damaged / "frame_1.jpg").write_bytes(b"")
    good = _acquisition(tmp_path, "TEST_B5_2", with_object=True)
    _run(tmp_path, [damaged, good])
    [done] = tmp_path.rglob("done.txt")
    assert done.parent.name == "TEST_B5_2"


@pytest.mark.parametrize("fails", [False, True])
def test_the_broker_keeps_whether_a_run_is_under_way(tmp_path, monkeypatch, fails):
    said = []
    publish = _RecordingMqtt.publish

    def record(self, topic, payload, qos=0, retain=False):
        said.append((topic, json.loads(payload), retain))
        publish(self, topic, payload, qos, retain)

    def fail(*_args, **_kwargs):
        raise RuntimeError("no")

    monkeypatch.setattr(_RecordingMqtt, "publish", record)
    if fails:
        monkeypatch.setattr(SegmenterProcess, "segment_list", fail)
        monkeypatch.setattr(SegmenterProcess, "segment_all", fail)
    acq_dir = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
    with contextlib.suppress(IndexError):
        _run(tmp_path, [acq_dir])
    kept = [
        (payload["running"], retain)
        for topic, payload, retain in said
        if topic.endswith("/running")
    ]
    assert kept == [(True, True), (False, True)]
