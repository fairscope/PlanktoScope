"""Reads the EcoTaxa table back, for the tests."""

import csv
import io


def read_table(file):
    """Read a table opened in binary mode.

    Returns the EcoTaxa type of each column, by column name, and one dict per object,
    from column name to the text of the cell.
    """
    reader = csv.reader(io.TextIOWrapper(file, encoding="utf-8", newline=""), delimiter="\t")
    names, types, *lines = reader
    return dict(zip(names, types, strict=True)), [dict(zip(names, x, strict=True)) for x in lines]
