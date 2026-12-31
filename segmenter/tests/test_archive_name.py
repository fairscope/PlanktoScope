"""The EcoTaxa archive name is a safe file name whatever the sample and acquisition ids."""

import json
import pathlib

import pytest

from planktoscope.segmenter import (
    export_archive_file_name,
    export_archive_path,
    export_ids_hash,
    own_archive_file_name,
    safe_file_name_part,
)
from planktoscope.segmenter.ecotaxa import archived_acquisition, ecotaxa_export
from tests.test_no_object_run import _acquisition, _run


@pytest.mark.parametrize(
    "text",
    ["Tara_2026-12-01", "station.4_net-200um", "A1"],
)
def test_safe_names_are_unchanged(text):
    assert safe_file_name_part(text) == text


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("north/south", "north_south"),
        ("../up", ".._up"),
        ("it's", "it_s"),
        ("12:30", "12_30"),
        ("baie de l'été", "baie_de_l__t_"),
        ('a"b*c?d<e>f|g\\h', "a_b_c_d_e_f_g_h"),
        ("tab\there", "tab_here"),
    ],
)
def test_unsafe_characters_become_underscores(text, expected):
    assert safe_file_name_part(text) == expected


def test_result_never_holds_a_path_separator():
    for text in ["a/b", "a\\b", "/abs", "..\\..\\x"]:
        part = safe_file_name_part(text)
        assert "/" not in part and "\\" not in part


def _shared_cases(kind="cases"):
    with open(pathlib.Path(__file__).with_name("export_archive_names.json"), encoding="utf-8") as f:
        return json.load(f)[kind]


@pytest.mark.parametrize(("sample", "acquisition", "expected"), _shared_cases())
def test_archive_name_matches_the_shared_table(sample, acquisition, expected):
    # lib/storage/db.test.js checks the web interface against the same table, so both
    # sides name the archive the same way.
    assert export_archive_file_name(sample, acquisition) == expected


def test_different_ids_never_share_a_name():
    # Two archives with one name: the second export would replace the first.
    names = {}
    for sample, acquisition, expected in _shared_cases():
        ids = (sample.replace(" ", "_"), acquisition.replace(" ", "_"))
        assert names.setdefault(expected, ids) == ids, (expected, ids, names[expected])


@pytest.mark.parametrize(
    ("sample", "acquisition", "name_before_102"),
    [
        ("Tara_2026-12-01", "Tara_2026-12-01_1", "ecotaxa_Tara_2026-12-01_1.zip"),
        ("Station_4", "net_1", "ecotaxa_Station_4_net_1.zip"),
        ("..", ".._1", "ecotaxa_.._1.zip"),
    ],
)
def test_safe_ids_keep_the_name_they_had(sample, acquisition, name_before_102):
    assert export_archive_file_name(sample, acquisition) == name_before_102


def test_hash_is_added_only_when_a_character_was_replaced():
    assert export_archive_file_name("Port_A", "A_001") == "ecotaxa_Port_A_A_001.zip"
    name = export_archive_file_name("Port:A", "A_001")
    assert name.startswith("ecotaxa_Port_A_A_001_") and name != "ecotaxa_Port_A_A_001.zip"
    assert name == f"ecotaxa_Port_A_A_001_{export_ids_hash('Port:A', 'A_001')}.zip"


def test_ids_hash_separates_the_two_ids():
    assert export_ids_hash("a/b", "c") != export_ids_hash("a", "b/c")
    assert len(export_ids_hash("été", "A_001")) == 8


@pytest.mark.parametrize(("sample", "acquisition", "acq_uuid", "expected"), _shared_cases("own"))
def test_own_name_matches_the_shared_table(sample, acquisition, acq_uuid, expected):
    assert own_archive_file_name(sample, acquisition, acq_uuid) == expected


FIRST = "9b2e0084-0d4a-4f0e-9d63-2b5f4c1c7a10"
SECOND = "5f3e9cfb-98a3-41a9-8ca9-3f36e4e5cf43"
OLD = "babylonian-lion"  # what the first versions wrote, the same for all


def _export(folder, acq_uuid, comment=""):
    """The archive of one object of the acquisition S_1 of the sample S; gives its name."""
    (folder / "a_0.jpg").write_bytes(b"a picture")
    metadata = {
        "sample_id": "S",
        "acq_id": "S_1",
        "acq_uuid": acq_uuid,
        "acq_camera_resolution": "1x1",
        "sample_comment": comment,
        "objects": [{"name": "a_0", "metadata": {"area": 1}}],
    }
    path = pathlib.Path(export_archive_path(str(folder), "S", "S_1", acq_uuid))
    ecotaxa_export(str(path), metadata, str(folder), keep_files=True)
    return path.name


@pytest.mark.parametrize("comment", ["", 'a "large"\tone\non two lines', "é" * 40_000])
def test_an_archive_says_which_acquisition_it_is_of(tmp_path, comment):
    assert archived_acquisition(tmp_path / _export(tmp_path, FIRST, comment)) == FIRST


def test_an_acquisition_never_takes_the_place_of_the_archive_of_another(tmp_path):
    usual = "ecotaxa_S_1.zip"
    assert _export(tmp_path, FIRST) == usual
    assert _export(tmp_path, SECOND) == "ecotaxa_S_1_5f3e9cfb.zip"
    # Segmented again, each one takes its own place.
    assert _export(tmp_path, FIRST) == usual
    (tmp_path / usual).unlink()
    assert _export(tmp_path, SECOND) == "ecotaxa_S_1_5f3e9cfb.zip"
    assert _export(tmp_path, FIRST) == usual
    assert archived_acquisition(tmp_path / usual) == FIRST


def test_the_archive_of_an_old_acquisition_is_not_replaced_by_a_new_one_nor_the_reverse(tmp_path):
    assert _export(tmp_path, OLD) == "ecotaxa_S_1.zip"
    assert _export(tmp_path, FIRST) == "ecotaxa_S_1_9b2e0084.zip"
    assert _export(tmp_path, OLD) == "ecotaxa_S_1.zip"
    (tmp_path / "ecotaxa_S_1.zip").unlink()
    assert _export(tmp_path, SECOND) == "ecotaxa_S_1.zip"
    assert _export(tmp_path, OLD) == f"ecotaxa_S_1_{export_ids_hash('S', 'S_1')}.zip"


def test_an_archive_cut_by_a_power_cut_is_written_again(tmp_path):
    path = tmp_path / _export(tmp_path, FIRST)
    path.write_bytes(path.read_bytes()[:-30])
    with pytest.raises(ValueError, match="does not say"):
        archived_acquisition(path)
    assert _export(tmp_path, FIRST) == path.name


def test_two_days_with_the_same_ids_make_two_archives(tmp_path):
    folders = []
    for acq_uuid, day in ((FIRST, "2026-11-10"), (SECOND, "2026-11-11")):
        made = _acquisition(tmp_path, "TEST_B5_1", with_object=True)
        described = json.loads((made / "metadata.json").read_text())
        (made / "metadata.json").write_text(json.dumps(described | {"acq_uuid": acq_uuid}))
        folders.append(made.parents[1].rename(tmp_path / "img" / day) / "TEST_B5" / "TEST_B5_1")
    assert _run(tmp_path, folders) == {"status": "Done"}
    archives = {path.name: archived_acquisition(path) for path in tmp_path.rglob("*.zip")}
    assert archives == {
        "ecotaxa_TEST_B5_1.zip": FIRST,
        "ecotaxa_TEST_B5_1_5f3e9cfb.zip": SECOND,
    }
