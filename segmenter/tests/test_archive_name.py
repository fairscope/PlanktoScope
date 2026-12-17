"""The EcoTaxa archive name is a safe file name whatever the sample and acquisition ids (#102)."""

import json
import pathlib

import pytest

from planktoscope.segmenter import export_archive_file_name, export_ids_hash, safe_file_name_part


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


def _shared_cases():
    with open(pathlib.Path(__file__).with_name("export_archive_names.json"), encoding="utf-8") as f:
        return json.load(f)["cases"]


@pytest.mark.parametrize(("sample", "acquisition", "expected"), _shared_cases())
def test_archive_name_matches_the_shared_table(sample, acquisition, expected):
    # lib/db.test.js checks the web interface against the same table, so both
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
