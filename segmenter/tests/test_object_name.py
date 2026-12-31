"""Object ids carry the acquisition, so two instruments never export the same one."""

import json
import zipfile

import pytest

from planktoscope.segmenter import SegmenterProcess, object_name

from .ecotaxa_table import read_table
from .test_min_size_end_to_end import _RecordingMqtt, _write_acquisition

FRAME = "12_30_05_123456"


def test_the_id_starts_with_8_characters_of_the_acquisition():
    assert object_name("7f395450-98a3-41a9-8ca9-3f36e4e5cf43", FRAME, 3) == f"7f395450_{FRAME}_3"


def test_two_instruments_in_the_same_microsecond_get_different_ids():
    a = object_name("7f395450-98a3-41a9-8ca9-3f36e4e5cf43", FRAME, 0)
    b = object_name("0c1d2e3f-0000-4000-8000-000000000000", FRAME, 0)
    assert a != b


@pytest.mark.parametrize("acq_uuid", [None, "", "short", "7f39-450-98a3", 12345678])
def test_no_usable_acq_uuid_keeps_the_former_id(acq_uuid):
    assert object_name(acq_uuid, FRAME, 1) == f"{FRAME}_1"


def _export(data_dir, acq_uuid):
    """Segment one acquisition, frame names included the same for everyone, and
    return its EcoTaxa table and the images of its archive."""
    acq_dir = _write_acquisition(data_dir, 0.75)
    path = acq_dir / "metadata.json"
    metadata = json.loads(path.read_text())
    if acq_uuid is not None:
        metadata["acq_uuid"] = acq_uuid
    path.write_text(json.dumps(metadata))
    segmenter = SegmenterProcess(None, str(data_dir))
    segmenter.segmenter_client = _RecordingMqtt(
        {
            "action": "segment",
            "path": [str(acq_dir)],
            "settings": {"ecotaxa": True, "keep": True, "process_id": 1, "process_min_ESD": 20},
        }
    )
    segmenter.treat_message()
    assert segmenter.segmenter_client.statuses[-1] == "Done"
    with (
        zipfile.ZipFile(data_dir / "export" / "ecotaxa" / "ecotaxa_TEST_899_A.zip") as archive,
        archive.open("ecotaxa_TEST_899_A.tsv") as table,
    ):
        images = {name for name in archive.namelist() if name.endswith(".jpg")}
        _, rows = read_table(table)
        return rows, images


def test_two_instruments_with_the_same_clock_and_names_share_no_id_and_no_image(tmp_path):
    a, a_images = _export(tmp_path / "a", "7f395450-98a3-41a9-8ca9-3f36e4e5cf43")
    b, b_images = _export(tmp_path / "b", "0c1d2e3f-0000-4000-8000-000000000000")
    assert len(a) == len(b) > 0
    assert not {row["object_id"] for row in a} & {row["object_id"] for row in b}
    assert not a_images & b_images


@pytest.mark.parametrize("acq_uuid", ["7f395450-98a3-41a9-8ca9-3f36e4e5cf43", None])
def test_the_table_still_names_every_image_of_its_archive(tmp_path, acq_uuid):
    table, images = _export(tmp_path, acq_uuid)
    assert len({row["object_id"] for row in table}) == len(table)
    assert {row["img_file_name"] for row in table} == images
    assert all(row["object_id"] + ".jpg" == row["img_file_name"] for row in table)


def test_only_the_id_and_the_image_name_change_in_the_table(tmp_path):
    before, _ = _export(tmp_path / "before", None)
    after, _ = _export(tmp_path / "after", "7f395450-98a3-41a9-8ca9-3f36e4e5cf43")
    changed = ["object_id", "img_file_name"]
    assert [c for c in after[0] if c != "acq_uuid"] == list(before[0])
    ignored = changed + ["acq_uuid", "process_datetime", "process_uuid"]
    for row_after, row_before in zip(after, before, strict=True):
        for column in changed:
            assert row_after[column] == "7f395450_" + row_before[column]
        for column in set(row_before) - set(ignored):
            assert row_after[column] == row_before[column]
