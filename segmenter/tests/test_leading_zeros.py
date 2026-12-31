"""A sample and an acquisition named 001 are still 001 in the EcoTaxa table."""

import json
import zipfile

from tests.ecotaxa_table import read_table
from tests.test_no_object_run import _acquisition, _run


def test_zeros_reach_the_table_and_the_archive_name(tmp_path):
    acq_dir = _acquisition(tmp_path, "P_001_001", with_object=True)
    metadata = json.loads((acq_dir / "metadata.json").read_text())
    metadata |= {"sample_project": "P", "sample_id": "P_001"}
    (acq_dir / "metadata.json").write_text(json.dumps(metadata))

    assert _run(tmp_path, [acq_dir])["status"] == "Done"

    [archive] = tmp_path.rglob("ecotaxa_*.zip")
    assert archive.name == "ecotaxa_P_001_001.zip"
    with zipfile.ZipFile(archive) as content:
        [name] = [n for n in content.namelist() if n.endswith(".tsv")]
        with content.open(name) as file:
            types, table = read_table(file)
    # [t]: EcoTaxa reads the ids as text, so it keeps the zeros too.
    assert {row["sample_id"] for row in table} == {"P_001"}
    assert {row["acq_id"] for row in table} == {"P_001_001"}
    assert types["sample_id"] == types["acq_id"] == "[t]"
