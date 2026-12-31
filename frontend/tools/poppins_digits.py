# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.68.0", "brotli==1.2.1"]
# ///
"""The ten digits of Poppins, with a second set of equal width.

    uv run tools/poppins_digits.py        (from frontend/, after npm ci)

The digits of Poppins, as shipped by @fontsource/poppins, are proportional (a "1" is half as wide as
a "0"), and `font-variant-numeric: tabular-nums` does nothing on them: a running counter wobbles,
and the digits of a column do not line up.

For each weight that the interface uses, this writes one small font that holds only the ten digits:
as they are in Poppins, and again centred in a cell as wide as the zero, which `tabular-nums` turns
on. src/assets/poppins/poppins-digits.css declares them as part of the family "Poppins", for the
digits only.

Run it again after changing the version of @fontsource/poppins. The output does not depend on the
day or the machine.

Poppins is under the SIL Open Font License 1.1; these files are a modified version under the same
license, which is copied beside them (OFL.txt).
"""

from pathlib import Path
import shutil

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph

FRONTEND = Path(__file__).resolve().parent.parent
PACKAGE = FRONTEND / "node_modules" / "@fontsource" / "poppins"
OUT = FRONTEND / "src" / "assets" / "poppins"
WEIGHTS = {400: "Regular", 500: "Medium"}
DIGITS = "0123456789"
SUFFIX = ".tf"  # "tabular figure", the usual glyph-name suffix
FAMILY = "Poppins Tabular Digits"


def build(weight: int, style: str) -> Path:
    font = TTFont(PACKAGE / "files" / f"poppins-latin-{weight}-normal.woff2")

    # Only the ten digits
    options = Options()
    options.layout_features = []
    options.glyph_names = True
    options.notdef_outline = True
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=[ord(d) for d in DIGITS])
    subsetter.subset(font)
    for tag in ("GSUB", "GPOS"):
        if tag in font:
            del font[tag]

    # A second copy of each digit, centred in a cell as wide as the zero
    cmap = font.getBestCmap()
    glyf, hmtx = font["glyf"], font["hmtx"]
    cell = hmtx[cmap[ord("0")]][0]
    pairs = []
    for digit in DIGITS:
        name = cmap[ord(digit)]
        advance, lsb = hmtx[name]
        shift = round((cell - advance) / 2)
        source = glyf[name]
        if source.isComposite():
            raise SystemExit(f"{name} is a composite glyph: this script copies outlines only")
        copy = Glyph()
        copy.numberOfContours = source.numberOfContours
        copy.endPtsOfContours = list(source.endPtsOfContours)
        copy.flags = source.flags[:]
        copy.coordinates = source.coordinates.copy()
        copy.coordinates.translate((shift, 0))
        copy.program = source.program
        copy.recalcBounds(glyf)
        tabular = name + SUFFIX
        glyf[tabular] = copy  # also adds the name to the font's glyph order
        hmtx[tabular] = (cell, lsb + shift)
        pairs.append((name, tabular))

    # The `tnum` feature swaps one set for the other.
    rules = "\n".join(f"  sub {a} by {b};" for a, b in pairs)
    addOpenTypeFeaturesFromString(
        font,
        "languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n"
        f"feature tnum {{\n{rules}\n}} tnum;\n",
    )

    # The copyright and the license stay as they are.
    names = font["name"]
    version = names.getDebugName(5) or ""
    for record in list(names.names):
        if record.nameID == 1:
            record.string = FAMILY
        elif record.nameID == 3:
            record.string = f"{FAMILY} {style}; derived from Poppins {version}"
        elif record.nameID == 4:
            record.string = f"{FAMILY} {style}"
        elif record.nameID == 6:
            record.string = f"{FAMILY} {style}".replace(" ", "")

    font.recalcTimestamp = False  # the same bytes on every run
    font.flavor = "woff2"
    target = OUT / f"poppins-digits-{weight}.woff2"
    font.save(target)

    check = TTFont(target)
    widths = {check["hmtx"][check.getBestCmap()[ord(d)] + SUFFIX][0] for d in DIGITS}
    if widths != {cell}:
        raise SystemExit(f"{target.name}: the tabular digits are not all {cell} wide: {widths}")
    print(f"{target.name}: {target.stat().st_size} bytes, tabular digit width {cell}/1000 em")
    return target


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for weight, style in WEIGHTS.items():
        build(weight, style)
    shutil.copyfile(PACKAGE / "LICENSE", OUT / "OFL.txt")


if __name__ == "__main__":
    main()
