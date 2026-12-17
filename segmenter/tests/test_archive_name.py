"""The EcoTaxa archive name is a safe file name whatever the sample and acquisition ids (#102)."""

import json
import pathlib

import pytest

from planktoscope.segmenter import export_archive_file_name, safe_file_name_part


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
