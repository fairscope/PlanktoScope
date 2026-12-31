"""Segmenting the images while they are taken gives what segmenting them afterwards gives."""

import json
import shutil
import threading
import time
import zipfile

import pytest

import planktoscope.segmenter
from planktoscope.segmenter import SegmenterProcess, images
from tests.ecotaxa_table import read_table
from tests.test_no_object_run import _acquisition
from tests.test_several_images_at_once import FRAMES, RUN, _Bus, _frames


class _Imager(threading.Thread):
    """Leaves the files of an acquisition as controller/imager does, one image after the other."""

    def __init__(self, folder, source, names, note, *, pace=0.02, hold_at=None, renamed=None):
        super().__init__(daemon=True)
        self.folder, self.source, self.names, self.note = folder, source, names, note
        self.pace, self.hold_at, self.renamed = pace, hold_at, renamed or {}
        self.go_on = threading.Event()
        metadata = json.loads((source / "metadata.json").read_text())
        self.final = {**metadata, "acq_nb_frame": len(names), "acq_imaged_volume": 0.5}
        folder.mkdir(parents=True)
        (folder / "integrity.check").write_text(
            "# planktoscope integrity file\n# filename,size,sha1\n"
        )
        known = {**metadata, "acq_nb_frame": FRAMES, "acq_imaged_volume": 9}
        note.write_text(json.dumps({"folder": str(folder), "total": FRAMES, "metadata": known}))

    def run(self):
        for number, name in enumerate(self.names):
            if number == self.hold_at:
                self.go_on.wait(30)
            time.sleep(self.pace)
            content = (self.source / name).read_bytes()
            stored = self.folder / self.renamed.get(name, name)
            # Seen before it is whole, as a file is.
            stored.write_bytes(content[:50])
            time.sleep(0.002)
            stored.write_bytes(content)
            with open(self.folder / "integrity.check", "a") as file:
                file.write(f"{stored.name},{len(content)},0\n")
        (self.folder / "metadata.json.tmp").write_text(json.dumps(self.final))
        (self.folder / "metadata.json.tmp").rename(self.folder / "metadata.json")
        self.note.unlink()


class _Heard(_Bus):
    """`statuses`: what the segmenter says of its run, in words."""

    @property
    def statuses(self):
        return [said["status"] for said in self.payloads]

    def ask_to_stop(self):
        self.msg = {"topic": "segmenter/segment", "payload": {"action": "stop"}}
        self._unread = True


def _segment(data, folder, bus=_Heard, **settings):
    planktoscope.segmenter.operations.reset_previous_mask()
    segmenter = SegmenterProcess(None, str(data))
    segmenter.segmenter_client = bus = bus(
        {
            "action": "segment",
            "path": [str(folder)],
            "settings": {"process_id": 1, "process_min_ESD": 5, **settings},
        }
    )
    segmenter.treat_message()
    return bus


def _results(data):
    """Every file, the table of the archive included."""
    found = {}
    for path in data.rglob("*"):
        if path.suffix == ".zip":
            with zipfile.ZipFile(path) as archive:
                for name in archive.namelist():
                    found[f"zip/{name}"] = RUN.sub(b"", archive.read(name))
        elif path.is_file():
            found[str(path.relative_to(data))] = RUN.sub(b"", path.read_bytes())
    return found


def _objects(bus):
    return [
        text
        for topic, text in bus.messages
        if topic not in ("status/segmenter", "status/segmenter/found")
    ]


def _found(bus):
    return [json.loads(text) for topic, text in bus.messages if topic == "status/segmenter/found"]


@pytest.fixture
def scene(tmp_path, monkeypatch):
    """Makes the images, and compares: `scene(count)` gives what is needed for so many of them."""
    monkeypatch.setattr(planktoscope.segmenter, "DENSITY_FROM", 5)
    monkeypatch.setattr(planktoscope.segmenter, "_LOOK_EVERY", 0.005)
    monkeypatch.setattr(planktoscope.segmenter, "frames_at_once", lambda: 1)
    note = tmp_path / "under-way.json"
    monkeypatch.setattr(images.ImagesBeingTaken.__init__, "__defaults__", (str(note),))
    source = _acquisition(tmp_path / "source", "TEST_1", with_object=False)
    _frames(source)
    names = sorted(path.name for path in source.glob("*.jpg"))
    place = source.relative_to(tmp_path / "source")

    def imager(count=FRAMES, **options):
        return _Imager(tmp_path / "live" / place, source, names[:count], note, **options)

    def afterwards():
        """The same folder, segmented once everything is there."""
        shutil.rmtree(tmp_path / "after", ignore_errors=True)
        folder = tmp_path / "after" / place
        shutil.copytree(tmp_path / "live" / place, folder)
        (folder / "done.txt").unlink(missing_ok=True)
        bus = _segment(tmp_path / "after", folder)
        return _results(tmp_path / "after"), _objects(bus)

    return imager, afterwards, tmp_path / "live"


# Fewer images than the background needs, just enough, and each side of "too close to the end":
# frames 6 and 15 make it calculated again for frames 7 and 16.
@pytest.mark.parametrize("count", [1, 3, 9, 10, 11, 16, 17, 18, 24])
def test_same_files_and_objects_as_afterwards(scene, count):
    imager, afterwards, data = scene
    playing = imager(count)
    playing.start()
    bus = _segment(data, playing.folder, during_acquisition=True)
    assert bus.statuses[-1] == "Done"
    files, objects = afterwards()
    assert _results(data) == files
    assert _objects(bus) == objects
    if count == FRAMES:
        assert sum("flat_color_" in name for name in files) == 2


def test_after_each_image_it_says_how_many_objects_there_are_and_shows_the_new_ones(scene):
    imager, _, data = scene
    playing = imager(12)
    playing.start()
    bus = _segment(data, playing.folder, during_acquisition=True)
    found = _found(bus)
    assert [said["images"] for said in found] == list(range(1, 13))
    assert {said["path"] for said in found} == {str(playing.folder)}
    counts = [said["objects"] for said in found]
    assert counts == sorted(counts)
    metrics = [
        json.loads(text)["name"]
        for topic, text in bus.messages
        if topic == "status/segmenter/metric"
    ]
    assert counts[-1] == len(metrics) > 0
    pictures = [data / picture for said in reversed(found) for picture in said["pictures"]]
    assert [picture.stem for picture in pictures] == metrics[::-1], "the newest first"
    assert all(picture.is_file() for picture in pictures)


def test_the_table_says_the_minimum_size_that_was_used(scene):
    imager, _, data = scene
    playing = imager()
    playing.final["process_min_ESD"] = 20  # of an earlier segmentation
    playing.start()
    _segment(data, playing.folder, during_acquisition=True, process_min_ESD=6)
    [table] = data.rglob("*.tsv")
    with open(table, "rb") as file:
        _, rows = read_table(file)
    assert {float(row["process_min_ESD"]) for row in rows} == {6}


def test_the_objects_come_before_the_end_of_the_acquisition(scene):
    imager, _, data = scene
    playing = imager(hold_at=14)
    seen = []

    class Watching(_Heard):
        def publish(self, topic, payload, qos=0, retain=False):
            super().publish(topic, payload, qos, retain)
            if "image 14/24" in payload:
                seen.append((playing.folder / "metadata.json").exists())
                playing.go_on.set()

    playing.start()
    bus = _segment(data, playing.folder, Watching, during_acquisition=True)
    assert seen == [False]
    assert bus.statuses[-1] == "Done"


def test_the_rest_is_caught_up_several_at_a_time(scene, monkeypatch):
    imager, afterwards, data = scene
    started = []
    start = SegmenterProcess._start_workers

    def noted(self):
        started.append(1)
        start(self)

    monkeypatch.setattr(SegmenterProcess, "_start_workers", noted)
    playing = imager(pace=0)
    playing.start()
    monkeypatch.setattr(planktoscope.segmenter, "frames_at_once", lambda: 3)
    segment = SegmenterProcess._segment_frame

    def slow(self, filename):
        if not started:
            playing.join()
        return segment(self, filename)

    monkeypatch.setattr(SegmenterProcess, "_segment_frame", slow)
    _segment(data, playing.folder, during_acquisition=True, several_at_once=True)
    assert started == [1]
    assert _results(data) == afterwards()[0]


def test_with_little_memory_the_images_wait_for_the_end(scene, monkeypatch):
    imager, afterwards, data = scene
    monkeypatch.setattr(planktoscope.segmenter, "free_memory_mib", lambda: 100)
    playing = imager(12)
    playing.start()
    _segment(data, playing.folder, during_acquisition=True)
    assert _results(data) == afterwards()[0]


def test_a_clock_that_goes_back_changes_nothing(scene):
    """The names give the time: the last images can come first in the order of the names."""
    imager, afterwards, data = scene
    playing = imager(20, renamed={f"frame_{k}.jpg": f"a_{k}.jpg" for k in range(15, 20)})
    playing.start()
    bus = _segment(data, playing.folder, during_acquisition=True)
    assert bus.statuses[-1] == "Done"
    assert _results(data) == afterwards()[0]


def test_a_stop_is_heard_during_the_wait_for_an_image(scene):
    imager, _, data = scene
    playing = imager(hold_at=12)
    asked = []

    class Stopping(_Heard):
        def publish(self, topic, payload, qos=0, retain=False):
            super().publish(topic, payload, qos, retain)
            if "image 8/24" in payload:  # its background needs images that are not there

                def stop():
                    asked.append(time.monotonic())
                    self.ask_to_stop()

                threading.Timer(1, stop).start()

    playing.start()
    bus = _segment(data, playing.folder, Stopping, during_acquisition=True)
    assert time.monotonic() - asked[0] < 0.5
    assert bus.statuses[-1] == "Interrupted"
    # Nothing says that it is segmented, and the acquisition goes on.
    assert not (playing.folder / "done.txt").exists()
    assert not list(data.rglob("*.zip"))
    playing.go_on.set()
    playing.join(30)
    assert (playing.folder / "metadata.json").exists()


def test_a_long_wait_is_not_a_silence(scene, monkeypatch):
    imager, _, data = scene
    monkeypatch.setattr(planktoscope.segmenter, "_SPEAK_EVERY", 0.05)
    playing = imager(12, hold_at=11)
    threading.Timer(1, playing.go_on.set).start()
    playing.start()
    bus = _segment(data, playing.folder, during_acquisition=True)
    assert sum("image 8/24" in said for said in bus.statuses) > 2


def test_an_acquisition_that_nobody_takes_is_an_error(scene):
    imager, _, data = scene
    playing = imager()
    playing.note.unlink()
    bus = _segment(data, playing.folder, during_acquisition=True)
    assert "No image is being taken" in bus.statuses[-1]


def test_an_acquisition_that_ends_without_its_metadata_is_an_error(scene):
    imager, _, data = scene
    playing = imager(hold_at=11)
    playing.start()
    threading.Timer(0.8, playing.note.unlink).start()
    bus = _segment(data, playing.folder, during_acquisition=True)
    assert "ended without its metadata" in bus.statuses[-1]


def test_one_that_is_over_already_is_segmented_as_usual(scene):
    imager, afterwards, data = scene
    playing = imager(12, pace=0)
    playing.run()
    _segment(data, playing.folder, during_acquisition=True)
    assert _results(data) == afterwards()[0]
