"""The EcoTaxa archive name is a safe file name whatever the sample and acquisition ids (#102)."""

import pytest

from planktoscope.segmenter import safe_file_name_part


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
