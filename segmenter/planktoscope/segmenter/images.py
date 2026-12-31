"""The images of a segmentation: those of an acquisition that is over, or of one under way.

Nothing here opens an image. The segmentation asks for as many as it needs, in their order, and is
told whether they are there: it takes the same images for the same calculation in both cases, which
is why its results are the same.
"""

import json
import os

EXTENSIONS = ("JPG", "jpg", "JPEG", "jpeg")

# What the imager keeps on the disk while an acquisition lasts (controller/imager/unfinished.py).
UNDER_WAY_PATH = "/home/pi/PlanktoScope/acquisition-under-way.json"

# The imager adds a line to it once an image is whole on the disk (controller/integrity.py).
INTEGRITY_FILE = "integrity.check"


class OrderChanged(Exception):
    """The images are not in the order they were taken in: the clock was set meanwhile."""


def images_in(path) -> list[str]:
    """The images of a folder, in the order of their names."""
    return sorted(
        entry.name
        for entry in os.scandir(path)
        if entry.name.endswith(EXTENSIONS) and not entry.is_dir()
    )


class StoredImages:
    """The images of an acquisition that is over."""

    over = True

    def __init__(self, path):
        self.names = images_in(path)

    @property
    def expected(self) -> int:
        return len(self.names)

    def look(self) -> None:
        """There is nothing more to see."""


class ImagesBeingTaken:
    """The images of an acquisition under way.

    `names` only grows: an image is there once its file is whole. `over` is true as soon as the
    imager has written metadata.json, which it does last, however the acquisition ends. When its
    program dies, it does so as it starts again.
    """

    def __init__(self, path, under_way_path=UNDER_WAY_PATH):
        """
        Raises:
            ValueError: the imager is not taking images for this folder.
        """
        self._path = path
        self._under_way_path = under_way_path
        self.names: list[str] = []
        self.over = False
        note = self._note()
        if note is None:
            raise ValueError(f"No image is being taken for {path}")
        # What is known before the end. The number of images and the volumes come with it.
        self.metadata: dict = note["metadata"]  # type: ignore[type-arg]
        self._total = int(note["total"])

    @property
    def expected(self) -> int:
        """How many images there will be, as far as is known."""
        return len(self.names) if self.over else max(self._total, len(self.names))

    def look(self) -> None:
        """See which images have come, and whether they are all there.

        Raises:
            OrderChanged: see there.
            ValueError: the acquisition ended, and nothing describes it.
        """
        if self.over:
            return
        # Before the images: those that come after this look are for the next one.
        over = self._is_described()
        if not over and self._note() is None and not (over := self._is_described()):
            raise ValueError(f"The acquisition in {self._path} ended without its metadata")
        if not over:
            self.names.extend(self._whole()[len(self.names) :])
            return
        stored = images_in(self._path)
        if stored[: len(self.names)] != self.names:
            raise OrderChanged
        self.names.extend(stored[len(self.names) :])
        self.over = True

    def _is_described(self) -> bool:
        return os.path.exists(os.path.join(self._path, "metadata.json"))

    def _note(self):
        """What the imager keeps of this acquisition, or None once it is over."""
        try:
            with open(self._under_way_path, encoding="utf-8") as file:
                note = json.load(file)
        except FileNotFoundError:
            return None
        same = os.path.realpath(note["folder"]) == os.path.realpath(self._path)
        return note if same else None

    def _whole(self) -> list[str]:
        """The images whose file is whole, in the order they were taken in."""
        with open(os.path.join(self._path, INTEGRITY_FILE), encoding="utf-8") as file:
            lines = file.read().split("\n")[:-1]  # the last one may still be being written
        names = (line.partition(",")[0] for line in lines if not line.startswith("#"))
        return [name for name in names if name.endswith(EXTENSIONS)]
