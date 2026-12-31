# Copyright (C) 2021 Romain Bazile
#
# This file is part of the PlanktoScope software.
#
# PlanktoScope is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version.
#
# PlanktoScope is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with PlanktoScope.  If not, see <http://www.gnu.org/licenses/>.

"""The archive for EcoTaxa: the image of each object, and a table that describes them.

Each column of the table begins with its level: img_, object_, process_, acq_ or sample_. EcoTaxa
only requires img_file_name and object_id.
"""

import csv
import io
import math
import numbers
import os
import re
import zipfile

from loguru import logger

# Written in the table as `process_export_version`. "2": sample_id holds the sample as typed, acq_id
# holds "<sample>_<acquisition>".
EXPORT_VERSION = "2"


def _is_missing(value):
    """True for None and NaN, which the table shows as an empty cell"""
    return value is None or (isinstance(value, numbers.Real) and value != value)


def _is_number(value):
    return isinstance(value, numbers.Real) and not isinstance(value, bool)


def _format_column(values):
    """The EcoTaxa type of a column, and the cells to write in it.

    A column is [f] when all its values are numbers, which are then written the same way: as
    integers if every row holds an integer, as floats otherwise. So one float, or one missing value,
    turns 29 into 29.0 in the whole column.
    Any other column is [t], and each of its values is written as it is.
    """
    present = [value for value in values if not _is_missing(value)]

    if not all(_is_number(value) for value in present) or all(value is None for value in values):
        return "[t]", ["" if _is_missing(value) else value for value in values]

    if len(present) == len(values) and all(isinstance(v, numbers.Integral) for v in present):
        return "[f]", values
    return "[f]", ["" if _is_missing(value) else float(value) for value in values]


def format_table(rows):
    """The table: the names of the columns, their types, then one line per object.

    Each row is a dict from column name to value. The columns come in the order in which the rows
    first name them.
    """
    names = list(dict.fromkeys(name for row in rows for name in row))
    # A row without the column gets NaN and not None: a column with no value at all is
    # [t] when its values are None, and [f] when they are NaN.
    columns = [_format_column([row.get(name, math.nan) for row in rows]) for name in names]

    table = io.StringIO(newline="")
    writer = csv.writer(table, delimiter="\t", lineterminator="\n")
    writer.writerow(names)
    writer.writerow([ecotaxa_type for ecotaxa_type, _ in columns])
    writer.writerows(zip(*(cells for _, cells in columns)))
    return table.getvalue()


_UUID = re.compile(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", re.IGNORECASE)


def acquisition_uuid(value: object) -> str | None:
    """The identifier of an acquisition, or None.

    The first versions wrote the name of the instrument in its place, the same for all.
    """
    return value if isinstance(value, str) and _UUID.fullmatch(value) else None


def archived_acquisition(archive_filepath: str | os.PathLike[str]) -> str | None:
    """The identifier of the acquisition that an archive is of, or None if it had none.

    Raises:
        ValueError: there is no archive, or it cannot be read.
    """
    try:
        # ecotaxa_export() writes the table last
        with (
            zipfile.ZipFile(archive_filepath) as archive,
            archive.open(archive.namelist()[-1]) as table,
        ):
            rows = csv.DictReader(io.TextIOWrapper(table, "utf-8", newline=""), delimiter="\t")
            next(rows)  # the types of the columns
            return acquisition_uuid(next(rows).get("acq_uuid"))
    except (OSError, zipfile.BadZipFile, IndexError, StopIteration, UnicodeError, csv.Error) as e:
        raise ValueError(f"{archive_filepath} does not say its acquisition") from e


def ecotaxa_export(archive_filepath, metadata, image_base_path, keep_files=False):
    """Write the archive. Returns 1, or 0 when there is no object.

    Args:
        archive_filepath (str): where to write it
        metadata (dict): what the imager and the segmenter say of the acquisition, with its "objects"
        image_base_path (str): folder of the images of the objects
        keep_files (bool): keep these images once they are in the archive
    """
    logger.info("Starting the ecotaxa archive export")
    with zipfile.ZipFile(archive_filepath, "w") as archive:
        tsv_content = []

        if "objects" in metadata:
            object_list = metadata.pop("objects")
        else:
            logger.error("No objects metadata recorded, cannot continue the export")
            return 0

        # EcoTaxa needs an acq_id that is the only one in a project, and the same acquisition id is
        # often used again for another sample. One that already starts with its sample does not have
        # it twice.
        sample_id = metadata.get("sample_id", "unknown_sample").replace(" ", "_")
        acquisition_id = metadata.get("acq_id", "unknown_acq").replace(" ", "_")
        if acquisition_id.startswith(sample_id + "_"):
            acq_suffix = acquisition_id[len(sample_id) + 1 :]
        else:
            acq_suffix = acquisition_id
        combined_id = f"{sample_id}_{acq_suffix}"
        # As typed, for EcoTaxa to group the acquisitions of one sample
        metadata["acq_id"] = combined_id

        # Lets a reader tell this layout from the archives of v2026.0.x, where sample_id also held
        # the sample and the acquisition
        metadata["process_export_version"] = EXPORT_VERSION

        # Some versions of the imager give a pair of numbers.
        if not isinstance(metadata["acq_camera_resolution"], str):
            metadata["acq_camera_resolution"] = (
                f"{metadata['acq_camera_resolution'][0]}x{metadata['acq_camera_resolution'][1]}"
            )

        for roi in object_list:
            tsv_line = {}
            tsv_line.update(metadata)
            # EcoTaxa refuses a field of more than 250 characters, and an outline can be longer.
            tsv_line.update(
                ("object_" + k, v) for k, v in roi["metadata"].items() if k != "contour"
            )
            tsv_line["object_id"] = roi["name"]

            filename = roi["name"] + ".jpg"

            # EcoTaxa numbers the images of an object from 0: there is one per object here
            tsv_line.update({"img_file_name": filename, "img_rank": 0})
            tsv_content.append(tsv_line)

            image_path = os.path.join(image_base_path, filename)

            archive.write(image_path, arcname=filename)
            if not keep_files:
                os.remove(image_path)

        table = format_table(tsv_content).encode("utf-8")

        # EcoTaxa refuses an archive whose table starts with a capital E.
        tsv_filename = f"ecotaxa_{combined_id}.tsv"

        archive.writestr(tsv_filename, table)
        if keep_files:
            with open(os.path.join(image_base_path, tsv_filename), "wb") as tsv_file:
                tsv_file.write(table)
    logger.success("Ecotaxa archive is ready!")
    return 1
