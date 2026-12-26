"""The EcoTaxa table keeps the sample as typed and a unique acquisition id.

Each test writes a few object images, hands `ecotaxa_export` the metadata the
segmenter builds, and reads the table back from the archive.
"""

import zipfile

import numpy as np
import pandas
import PIL.Image
import pytest

from planktoscope.segmenter import ecotaxa


def _export(tmp_path, sample_id, acq_id):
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
    }
    archive = tmp_path / "export.zip"
    assert ecotaxa.ecotaxa_export(str(archive), metadata, str(objects_dir), keep_files=True)

    with zipfile.ZipFile(archive) as zf:
        [tsv_name] = [n for n in zf.namelist() if n.endswith(".tsv")]
        with zf.open(tsv_name) as tsv:
            table = pandas.read_csv(tsv, sep="\t", header=[0, 1], dtype=str)
    types = dict(table.columns)
    table.columns = table.columns.droplevel(1)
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

    assert (table["sample_id"] == sample_id).all()
    assert (table["acq_id"] == expected_acq_id).all()
    for column in ("sample_id", "acq_id", "process_export_version"):
        assert types[column] == "[t]"


def test_same_acquisition_id_in_two_samples_stays_unique(tmp_path):
    acq_ids = []
    for sample_id in ("S1", "S2"):
        folder = tmp_path / sample_id
        folder.mkdir()
        _, table, _ = _export(folder, sample_id, "A_001")
        assert (table["sample_id"] == sample_id).all()
        acq_ids.append(table["acq_id"].iloc[0])

    assert acq_ids == ["S1_A_001", "S2_A_001"]


def test_two_acquisitions_of_one_sample_share_the_sample(tmp_path):
    rows = []
    for acq_id in ("S1_1", "S1_2"):
        folder = tmp_path / acq_id
        folder.mkdir()
        _, table, _ = _export(folder, "S1", acq_id)
        rows.append((table["sample_id"].iloc[0], table["acq_id"].iloc[0]))

    assert rows == [("S1", "S1_1"), ("S1", "S1_2")]


def test_the_only_image_of_an_object_has_rank_0(tmp_path):
    _, table, types = _export(tmp_path, "GG45", "5_2")

    assert table["object_id"].is_unique
    assert (table["img_rank"] == "0").all()
    assert types["img_rank"] == "[f]"


def test_export_version_marks_the_layout(tmp_path):
    _, table, _ = _export(tmp_path, "GG45", "5_2")

    assert (table["process_export_version"] == "2").all()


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
