"""The EcoTaxa table keeps the sample as typed and a unique acquisition id.

Each test writes a few object images, hands `ecotaxa_export` the metadata the
segmenter builds, and reads the table back from the archive.
"""

import zipfile

import numpy as np
import PIL.Image
import pytest

from planktoscope.segmenter import ecotaxa
from tests.ecotaxa_table import read_table


def _export(tmp_path, sample_id, acq_id, **more):
    objects_dir = tmp_path / "objects"
    objects_dir.mkdir()
    objects = []
    for i in range(2):
        name = f"01_00_00_000000_{i}"
        PIL.Image.fromarray(np.full((8, 8, 3), 200, dtype=np.uint8)).save(
            objects_dir / f"{name}.jpg"
        )
        objects.append({"name": name, "metadata": {"area": 10 + i}})

    metadata = {
        "sample_project": "Project",
        "sample_id": sample_id,
        "acq_id": acq_id,
        "acq_camera_resolution": [4056, 3040],
        "process_id": "Project_GG45_1",
        "objects": objects,
        **more,
    }
    archive = tmp_path / "export.zip"
    assert ecotaxa.ecotaxa_export(str(archive), metadata, str(objects_dir), keep_files=True)

    with zipfile.ZipFile(archive) as zf:
        [tsv_name] = [n for n in zf.namelist() if n.endswith(".tsv")]
        with zf.open(tsv_name) as tsv:
            types, table = read_table(tsv)
        # The copy kept beside the images is the table of the archive.
        assert (objects_dir / tsv_name).read_bytes() == zf.read(tsv_name)
    return tsv_name, table, types


@pytest.mark.parametrize(
    "sample_id, acq_id, expected_acq_id",
    [
        ("GG45", "5_2", "GG45_5_2"),  # acquisition typed on its own
        ("GG45", "GG45_5_2", "GG45_5_2"),  # acquisition that already starts with the sample
        ("Station 4", "net 1", "Station_4_net_1"),  # spaces
        ("12", "1", "12_1"),  # digits only
    ],
)
def test_sample_is_kept_and_acquisition_is_prefixed(tmp_path, sample_id, acq_id, expected_acq_id):
    _, table, types = _export(tmp_path, sample_id, acq_id)

    assert {row["sample_id"] for row in table} == {sample_id}
    assert {row["acq_id"] for row in table} == {expected_acq_id}
    for column in ("sample_id", "acq_id", "process_export_version"):
        assert types[column] == "[t]"


def test_same_acquisition_id_in_two_samples_stays_unique(tmp_path):
    acq_ids = []
    for sample_id in ("S1", "S2"):
        folder = tmp_path / sample_id
        folder.mkdir()
        _, table, _ = _export(folder, sample_id, "A_001")
        assert {row["sample_id"] for row in table} == {sample_id}
        acq_ids.append(table[0]["acq_id"])

    assert acq_ids == ["S1_A_001", "S2_A_001"]


def test_two_acquisitions_of_one_sample_share_the_sample(tmp_path):
    rows = []
    for acq_id in ("S1_1", "S1_2"):
        folder = tmp_path / acq_id
        folder.mkdir()
        _, table, _ = _export(folder, "S1", acq_id)
        rows.append((table[0]["sample_id"], table[0]["acq_id"]))

    assert rows == [("S1", "S1_1"), ("S1", "S1_2")]


def test_the_only_image_of_an_object_has_rank_0(tmp_path):
    _, table, types = _export(tmp_path, "GG45", "5_2")

    assert len({row["object_id"] for row in table}) == len(table) == 2
    assert {row["img_rank"] for row in table} == {"0"}
    assert types["img_rank"] == "[f]"


def test_export_version_marks_the_layout(tmp_path):
    _, table, _ = _export(tmp_path, "GG45", "5_2")

    assert {row["process_export_version"] for row in table} == {"2"}


@pytest.mark.parametrize(
    "sample_id, acq_id, tsv_name",
    [
        ("GG45", "5_2", "ecotaxa_GG45_5_2.tsv"),
        ("GG45", "GG45_5_2", "ecotaxa_GG45_5_2.tsv"),
        ("Station 4", "net 1", "ecotaxa_Station_4_net_1.tsv"),
    ],
)
def test_tsv_file_name_is_unchanged(tmp_path, sample_id, acq_id, tsv_name):
    name, _, _ = _export(tmp_path, sample_id, acq_id)

    assert name == tsv_name


def test_the_fields_that_people_added_are_text_columns(tmp_path):
    own = {"sample_temperature_degc": "14.2", "sample_fixative": "Lugol 1%", "sample_station": ""}
    _, table, types = _export(tmp_path, "GG45", "5_2", **own)

    for column, value in own.items():
        assert types[column] == "[t]"
        assert {row[column] for row in table} == {value}
