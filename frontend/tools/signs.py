# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.1", "skia-pathops==0.9.2"]
# ///
"""The signs of the interface, small and large, drawn from one set: Lucide.

    uv run tools/signs.py        (from frontend/, after npm ci)

It writes:

    src/assets/signs/  one font with only the small signs that the pages use. A page writes <i
                       class="mdi mdi-check" aria-hidden="true" />.
    src/assets/pages/  the sign of each page (PageIcon.jsx), an SVG that takes the colour of its
                       text

The names of the small signs are those of Material Design Icons, and SIGNS says which drawing each
one shows. To add one: find it on lucide.dev, add a line to SIGNS or to PAGES, and run this again. A
name that is not in the table shows an empty box: src/assets/signs/signs.test.js fails on it.

The drawings are read from the npm package named in PACKAGE, downloaded and checked against its
hash; it is large, so it is not a dependency. It has no logos: those of the browsers and of the
systems come from @mdi/font.

Lucide is under the ISC License (some drawings MIT), the logos under the Apache License 2.0; both
are beside the font. The output does not depend on the day or the machine.
"""

import base64
import hashlib
import io
from pathlib import Path
import re
import tarfile
import urllib.request

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import SVGPath, parse_path
from fontTools.ttLib import TTFont
import pathops

FRONTEND = Path(__file__).resolve().parent.parent
OUT = FRONTEND / "src" / "assets" / "signs"
OUT_PAGES = FRONTEND / "src" / "assets" / "pages"
LOGOS = FRONTEND / "node_modules" / "@mdi" / "font" / "fonts" / "materialdesignicons-webfont.ttf"
PACKAGE = "https://registry.npmjs.org/lucide-static/-/lucide-static-1.96.0.tgz"
SHA512 = "xjj8LLed8VFbH0iG45D7SCUkA/kZbGWP0vCwsufIeZE2TaGMJ4b8yKMY6dguauvTaNpliK1ofjAfiIuHY0USzQ=="

# The cell is 960 units, 40 for each of the 24 of a drawing, with the baseline an
# eighth above its foot: in a line of text the sign stands level with the capitals.
EM, FOOT, GRID = 960, 120, 24
# How thick the line is, on the grid of 24. A page's sign is shown larger than a small
# one (22 px, against 16 to 20), so its line is thinner: they look alike on the screen.
LINE, PAGE_LINE = 2, 1.75

# Ours, on the same grid and with the same line, for no set has a PlanktoScope: seen from the front,
# its base with the screen and a light, and the tube of the optics on it. Stop is solid: an empty
# square is a box to tick.
INSTRUMENT = "instrument"
DRAWN = {
    INSTRUMENT: """\
  <rect x="2.5" y="12" width="19" height="9.5" rx="2" />
  <path d="M9.75 12V3h4.5v9" />
  <path d="M8.5 3h7" />
  <path d="M6.5 16.75h4" />
  <path d="M17.5 16.75h.01" />""",
    "stop": """  <rect x="6" y="6" width="12" height="12" rx="1" />""",
}

SOLID = {"stop"}

SIGNS = {
    # Directions
    "arrow-down": "arrow-down",
    "arrow-left": "arrow-left",
    "arrow-right": "arrow-right",
    "arrow-right-bold": "arrow-right",
    "arrow-u-left-top": "undo-2",
    "arrow-up": "arrow-up",
    "arrow-up-bold": "arrow-up",
    "chevron-down": "chevron-down",
    "chevron-left": "chevron-left",
    "chevron-right": "chevron-right",
    "chevron-up": "chevron-up",
    "page-first": "chevron-first",
    "page-last": "chevron-last",
    "sort-ascending": "arrow-up",
    "sort-descending": "arrow-down",
    "unfold-more-horizontal": "chevrons-up-down",
    "drag-horizontal-variant": "equal",
    "open-in-new": "external-link",
    # What a button does
    "check": "check",
    "close": "x",
    "clock-outline": "clock",
    "cloud-alert-outline": "cloud-alert",
    "cloud-check-outline": "cloud-check",
    "cloud-upload-outline": "cloud-upload",
    "content-save": "save",
    "delete-outline": "trash-2",
    "download": "download",
    "flash": "zap",
    "form-textbox": "square-pen",
    "history": "history",
    "link": "link",
    "logout": "log-out",
    "magnify": "search",
    "menu": "menu",
    "dock-left": "panel-left",
    "minus": "minus",
    "paperclip": "paperclip",
    "pause": "pause",
    "pencil": "pencil",
    "play": "play",
    "plus": "plus",
    "power": "power",
    "refresh": "refresh-cw",
    "repeat": "repeat",
    "shuffle-variant": "shuffle",
    "stop": "stop",
    "undo": "undo-2",
    "cursor-default-click-outline": "mouse-pointer-click",
    # The live image
    "camera": "camera",
    "camera-iris": "aperture",
    "fit-points": "focus",
    "fullscreen": "maximize",
    "fullscreen-exit": "minimize",
    "magnify-minus-outline": "zoom-out",
    "magnify-plus-outline": "zoom-in",
    "video": "video",
    # What a message says
    "alert-circle": "circle-alert",
    "alert-circle-outline": "circle-alert",
    "alert-outline": "triangle-alert",
    "check-circle": "circle-check",
    "help-circle-outline": "circle-question-mark",
    "information": "info",
    "information-outline": "info",
    "loading": "loader-circle",
    # The pages, small: the sign of the page itself (PAGES)
    "virus-outline": "eye",
    "file-document-edit-outline": "clipboard-list",
    "camera-enhance": "camera",
    "image-filter-center-focus": "scan-search",
    "clipboard-check-outline": "clipboard-check",
    "crosshairs": "sliders-horizontal",
    "cog-sync": "settings",
    "update": "download",
    "book-outline": "book-open",
    # Things
    "beaker-outline": "beaker",
    "book-open-variant": "book-open",
    "approximately-equal": "equal-approximately",
    "bottle-tonic": "milk",
    "brightness-6": "sun-moon",
    "eye": "eye",
    "eyedropper-variant": "pipette",
    "file-chart": "file-chart-column",
    "file-document-outline": "file-text",
    "file-pdf-box": "file-text",
    "flask-outline": "flask-conical",
    "folder-image": "folder-open",
    "image-multiple-outline": "images",
    "microscope": INSTRUMENT,
    "ruler": "ruler",
    "tune": "sliders-horizontal",
    "water-pump": "droplets",
    "wifi": "wifi",
    # Choices and steps
    "radiobox-blank": "circle",
    "radiobox-marked": "circle-dot",
    # The devices of the guided tests
    "cellphone": "smartphone",
    "desktop-classic": "monitor",
    "devices": "monitor-smartphone",
    "laptop": "laptop",
    "tablet": "tablet",
}
# The sign of each page. Those of the navigation and of Home come with every page, those of the
# two folders with what shows them: the menu of the instrument's name, and Settings.
PAGES = {
    "home": "house",
    "preview": "eye",
    "metadata": "clipboard-list",
    "verification": "list-checks",
    "acquisition": "camera",
    "validation": "circle-check",
    "calibration": "sliders-horizontal",
    "learn": "graduation-cap",
    "feedback": "message-square",
    "tests": "clipboard-check",
    "help": "life-buoy",
    "settings": "settings",
    "name/again": "refresh-cw",
    "name/restart": "rotate-cw",
    "name/shutdown": "power",
    "settings/network": "wifi",
    "settings/update": "download",
    "settings/storage": "hard-drive",
    "settings/account": "user",
    "settings/connections": "plug",
    "settings/preferences": "palette",
    "settings/instrument": INSTRUMENT,
}
# A dot of three sizes: the radius, in units of the cell.
DOTS = {"circle-small": 80, "circle-medium": 150, "circle": 320}
MARKS = ["apple", "apple-safari", "google-chrome", "linux", "microsoft-windows"]

CSS = """\
/* GENERATED by tools/signs.py: do not edit by hand.
 *
 * The small signs of the interface: Lucide, under the names the pages use
 * (tools/signs.py says which drawing each name shows). Browser and system
 * logos: Material Design Icons.
 */

@font-face {
  font-family: "PlanktoScope Signs";
  src: url(./signs.woff2) format("woff2");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}

/* A SIGN NEVER RESIZES ITS LABEL. Until the font has arrived a browser may draw
 * another one's glyph for these codes: macOS shows a wide emoji, which pushed
 * the words beside it. The box is 1em by 1em and clips what it holds, so such a
 * glyph can show for an instant but moves nothing. The box is the whole sign:
 * centred beside a text or alone in a button, the drawing is centred too. */
.mdi {
  display: inline-block;
  flex: none;
  width: 1em;
  height: 1em;
  overflow: hidden;
  line-height: 1;
  vertical-align: -0.125em;
}
.mdi::before {
  display: block;
  font: normal normal normal 1em/1 "PlanktoScope Signs";
  text-rendering: auto;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

%s
/* a sign that turns while something is under way */
.mdi-spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .mdi-spin {
    animation-duration: 2.4s;
  }
}
"""


def drawings() -> dict[str, str]:
    """What is inside the <svg> of every drawing of the package, by name."""
    data = urllib.request.urlopen(PACKAGE).read()
    if base64.b64encode(hashlib.sha512(data).digest()).decode() != SHA512:
        raise SystemExit("the downloaded package is not the one this script was written for")
    inside = dict(DRAWN)
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive:
            if match := re.fullmatch(r"package/icons/(.+)\.svg", member.name):
                svg = archive.extractfile(member).read().decode()
                inside[match[1]] = re.search(r"<svg[^>]*>\n?(.*?)\s*</svg>", svg, re.S)[1]
        licence = archive.extractfile("package/LICENSE").read()
    (OUT / "LICENSE-LUCIDE").write_bytes(licence)
    return inside


def picture(inside: str) -> str:
    """The sign of a page, as a file: a line in the colour of the text."""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {GRID} {GRID}" fill="none" stroke="currentColor" '
        f'stroke-width="{PAGE_LINE}" stroke-linecap="round" stroke-linejoin="round">\n{inside}\n</svg>\n'
    )


def outline(draw) -> object:
    pen = TTGlyphPen(None)
    draw(pen)
    return pen.glyph()


def from_svg(path: str):
    # An SVG counts down from the top of the cell (-960 to 0), a font up.
    flip = (1, 0, 0, -1, 0, -FOOT)
    return outline(
        lambda pen: parse_path(path, TransformPen(Cu2QuPen(pen, 0.5, all_quadratic=True), flip))
    )


def from_line(inside: str, solid: bool = False):
    """A font has no lines, only shapes: the outline of the line, its crossings merged."""
    line = pathops.Path()
    svg = f'<svg xmlns="http://www.w3.org/2000/svg">{inside}</svg>'
    SVGPath.fromstring(svg.encode()).draw(line.getPen(glyphSet=None))
    fill = pathops.Path(line)
    line.stroke(LINE, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    line.convertConicsToQuads(0.005)
    if solid:
        line.addPath(fill)
    line.simplify(fix_winding=True, keep_starting_points=False)
    scale = EM / GRID
    up = (scale, 0, 0, -scale, 0, EM - FOOT)
    return outline(lambda pen: line.draw(TransformPen(Cu2QuPen(pen, 0.5, all_quadratic=True), up)))


def dot(radius: int):
    x, y, k = EM / 2, EM / 2, radius * 0.5523
    r = radius
    path = (
        f"M{x - r} {-y}C{x - r} {-y - k} {x - k} {-y - r} {x} {-y - r}S{x + r} {-y - k} {x + r} {-y}"
        f"S{x + k} {-y + r} {x} {-y + r}S{x - r} {-y + k} {x - r} {-y}Z"
    )
    return from_svg(path)


def build() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    inside = drawings()
    for name, drawing in PAGES.items():
        (OUT_PAGES / f"{name}.svg").write_text(picture(inside[drawing]))
    logos = TTFont(LOGOS)
    names, scale = logos.getGlyphSet(), EM / logos["head"].unitsPerEm
    glyphs = {name: from_line(inside[drawing], drawing in SOLID) for name, drawing in SIGNS.items()}
    glyphs |= {name: dot(radius) for name, radius in DOTS.items()}
    for name in MARKS:
        glyphs[name] = outline(
            lambda pen: names[name].draw(TransformPen(pen, (scale, 0, 0, scale, 0, 0)))
        )

    order = [".notdef", *sorted(glyphs)]
    codes = {0xE000 + i: name for i, name in enumerate(order[1:])}
    font = FontBuilder(EM, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap(codes)
    font.setupGlyf({".notdef": TTGlyphPen(None).glyph(), **glyphs})
    font.setupHorizontalMetrics(
        {name: (EM, font.font["glyf"][name].xMin if name in glyphs else 0) for name in order}
    )
    font.setupHorizontalHeader(ascent=EM - FOOT, descent=-FOOT)
    font.setupOS2(
        sTypoAscender=EM - FOOT, sTypoDescender=-FOOT, usWinAscent=EM - FOOT, usWinDescent=FOOT
    )
    font.setupNameTable({"familyName": "PlanktoScope Signs", "styleName": "Regular"})
    font.setupPost(keepGlyphNames=False)
    font.font["head"].created = font.font["head"].modified = 3_849_724_800  # a fixed day
    font.font.recalcTimestamp = False
    font.font.flavor = "woff2"
    font.font.save(OUT / "signs.woff2")

    rules = "".join(
        f'.mdi-{name}::before {{ content: "\\{code:X}"; }}\n' for code, name in codes.items()
    )
    (OUT / "signs.css").write_text(CSS % rules)
    print(len(glyphs), "signs,", (OUT / "signs.woff2").stat().st_size, "bytes")


if __name__ == "__main__":
    build()
