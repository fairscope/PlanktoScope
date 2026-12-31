"""A run in which an acquisition holds no object says so.

The frames are a plain background: the segmenter finds nothing, makes no archive and no table, and
its last status names the acquisition.
"""

import json

import cv2
import numpy as np

from planktoscope.segmenter import SegmenterProcess


class _RecordingMqtt:
    def __init__(self, payload):
        self.msg = {"topic": "segmenter/segment", "payload": payload}
        self._unread = True
        self.client = self
        self.payloads = []

    def new_message_received(self):
        return self._unread

    def read_message(self):
        self._unread = False

    def publish(self, topic, payload, qos=0, retain=False):
        if topic == "status/segmenter":
            self.payloads.append(json.loads(payload))


def _acquisition(data_dir, name, with_object):
    acq_dir = data_dir / "img" / "2026-01-01" / "TEST_B5" / name
    acq_dir.mkdir(parents=True)
    for k in range(3):
        frame = np.full((240, 240, 3), 200, dtype=np.uint8)
        if with_object:
            cv2.circle(frame, (60 + 60 * k, 120), 20, (40, 40, 40), thickness=cv2.FILLED)
        cv2.imwrite(str(acq_dir / f"frame_{k}.jpg"), frame)
    metadata = {
        "sample_project": "TEST",
        "sample_id": "TEST_B5",
        "acq_id": name,
        "acq_camera_resolution": "240x240",
        "process_pixel": 1.0,
    }
    (acq_dir / "metadata.json").write_text(json.dumps(metadata))
    return acq_dir


def _run(data_dir, paths):
    segmenter = SegmenterProcess(None, str(data_dir))
    segmenter.segmenter_client = _RecordingMqtt(
        {
            "action": "segment",
            "path": [str(p) for p in paths],
            "settings": {
                "force": False,
                "recursive": False,
                "ecotaxa": True,
                "keep": True,
                "process_id": 1,
            },
        }
    )
    segmenter.treat_message()
    return segmenter.segmenter_client.payloads[-1]


def test_a_clean_cell_ends_done_and_is_named(tmp_path):
    empty = _acquisition(tmp_path, "TEST_B5_EMPTY", with_object=False)
    last = _run(tmp_path, [empty])
    assert last == {"status": "Done", "no_objects": [str(empty)]}
    # What the Validation page misses today: no archive and no table
    assert not (tmp_path / "export" / "ecotaxa" / "ecotaxa_TEST_B5_EMPTY.zip").exists()
    assert not list(empty.rglob("ecotaxa_*.tsv"))
    # Kept with the run, beside done.txt, for when the person comes back
    assert (empty / "done.txt").exists()
    assert (empty / "no_objects.txt").exists()


def test_a_run_with_objects_keeps_the_plain_done(tmp_path):
    full = _acquisition(tmp_path, "TEST_B5_FULL", with_object=True)
    assert _run(tmp_path, [full]) == {"status": "Done"}
    assert (full / "done.txt").exists()
    assert not (full / "no_objects.txt").exists()


def test_a_run_that_finds_objects_removes_an_old_marker(tmp_path):
    full = _acquisition(tmp_path, "TEST_B5_AGAIN", with_object=True)
    (full / "no_objects.txt").write_text("2026-01-01T00:00:00")
    assert _run(tmp_path, [full]) == {"status": "Done"}
    assert not (full / "no_objects.txt").exists()
