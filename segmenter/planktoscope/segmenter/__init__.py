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

"""Finds the objects in the images of an acquisition, and measures them.

It writes their images and the archive for EcoTaxa. It takes its orders on the bus,
`segmenter/segment`, one at a time, and says where it is on `status/segmenter`.
"""

import contextlib
import ctypes
import datetime
import hashlib
import itertools
import json
import mmap
import multiprocessing
import os
import re
import shutil
import signal
import sys
import time
from collections import deque
from concurrent.futures import Future, ProcessPoolExecutor, ThreadPoolExecutor, wait
from dataclasses import dataclass, field
from uuid import uuid4

import cv2
import numpy as np
import skimage.exposure
import skimage.measure
from loguru import logger

import planktoscope.mqtt
import planktoscope.segmenter.ecotaxa
import planktoscope.segmenter.encoder
import planktoscope.segmenter.operations
from planktoscope.segmenter.images import ImagesBeingTaken, OrderChanged, StoredImages

logger.info("planktoscope.segmenter is loaded")


_UNSAFE_FILE_NAME_CHARS = re.compile(r"[^A-Za-z0-9._-]")


def safe_file_name_part(text: str) -> str:
    """A part of the name of an archive, safe in any copy and any upload.

    Everything but ASCII letters, digits, ".", "_" and "-" becomes "_".
    """
    return _UNSAFE_FILE_NAME_CHARS.sub("_", str(text))


def export_archive_file_name(sample: str, acquisition: str) -> str:
    """The name of the EcoTaxa archive of an acquisition.

    lib/storage/db.js makes it again to find the file (exportArchiveFileName): keep both the same.
    An acquisition whose id begins with that of its sample does not have it twice.
    Two ids could give the same name once characters are replaced ("été" and "étè" both give "_t_"),
    and the second archive would take the place of the first: the name then ends with a hash of the
    ids.
    EcoTaxa refuses an archive that starts with a capital E.
    """
    sample = str(sample).replace(" ", "_")
    acquisition = str(acquisition).replace(" ", "_")
    if acquisition.startswith(sample + "_"):
        acq_suffix = acquisition[len(sample) + 1 :]
    else:
        acq_suffix = acquisition
    safe_sample = safe_file_name_part(sample)
    safe_suffix = safe_file_name_part(acq_suffix)
    name = f"ecotaxa_{safe_sample}_{safe_suffix}"
    if (safe_sample, safe_suffix) != (sample, acq_suffix):
        name += "_" + export_ids_hash(sample, acquisition)
    return name + ".zip"


def own_archive_file_name(sample: str, acquisition: str, acq_uuid: str | None) -> str:
    """Name of the EcoTaxa archive of an acquisition when another one holds the usual name.

    It ends with the first 8 characters of `acq_uuid`, or of the hash of the ids without one.
    Same as ownArchiveFileName in lib/storage/db.js.
    """
    sample = str(sample).replace(" ", "_")
    acquisition = str(acquisition).replace(" ", "_")
    own = acq_uuid[:8] if acq_uuid else export_ids_hash(sample, acquisition)
    return export_archive_file_name(sample, acquisition).removesuffix(".zip") + f"_{own}.zip"


def export_archive_path(folder: str, sample: str, acquisition: str, acq_uuid: object) -> str:
    """Where the EcoTaxa archive of an acquisition goes: never in the place of another one's.

    The usual name does not say the day, and two acquisitions can have the same ids on two days.
    One that has an archive already gets the same place again.
    """
    uuid = planktoscope.segmenter.ecotaxa.acquisition_uuid(acq_uuid)
    usual = os.path.join(folder, export_archive_file_name(sample, acquisition))
    own = os.path.join(folder, own_archive_file_name(sample, acquisition, uuid))
    if os.path.exists(own):
        return own
    try:
        holder = planktoscope.segmenter.ecotaxa.archived_acquisition(usual)
    except ValueError:
        # No archive, or one that a power cut left without its end: nobody can read it.
        return usual
    return usual if holder == uuid else own


def export_ids_hash(sample: str, acquisition: str) -> str:
    """The first 8 hex digits of the SHA-256 of both ids.

    No folder has a NUL in its name, so ("a/b", "c") and ("a", "b/c") differ.
    """
    ids = f"{sample}\0{acquisition}".encode("utf-8")
    return hashlib.sha256(ids).hexdigest()[:8]


def _flat_correction(image, flat):
    """Divide an image by the flat and bring the result back to 8 bits."""
    # A black flat gives an infinite or undefined ratio: 255, or 0 for a black pixel.
    with np.errstate(divide="ignore", invalid="ignore"):
        return skimage.exposure.rescale_intensity(
            image / flat, in_range=(0, 1.04), out_range="uint8"
        )


def _flat_correction_table():
    """Result of _flat_correction() for the pixel value v under the flat value f, at 256 * f + v."""
    values = np.arange(256, dtype=np.uint8)
    return _flat_correction(np.tile(values, 256), np.repeat(values, 256))


_FLAT_TABLE = _flat_correction_table()

# Few enough rows at a time to stay in the cache of the processor
_FLAT_ROWS = 4


def divide_by_flat(image, flat):
    """Divide an image by the flat and bring the result back to 8 bits.

    Both hold 8-bit values, so there are only 65,536 divisions: they are done once, by
    _flat_correction(), and read for each pixel. The result is the same, byte for byte.
    """
    corrected = np.empty(image.shape, dtype=np.uint8)
    block = (_FLAT_ROWS, *image.shape[1:])
    pairs = np.empty(block, dtype=np.uint16)
    # take() copies any other type of index to this one, more slowly.
    indices = np.empty(block, dtype=np.intp)
    for start in range(0, image.shape[0], _FLAT_ROWS):
        rows = slice(start, start + _FLAT_ROWS)
        count = len(image[rows])
        np.left_shift(flat[rows], 8, out=pairs[:count], dtype=np.uint16)
        np.bitwise_or(pairs[:count], image[rows], out=pairs[:count])
        np.copyto(indices[:count], pairs[:count])
        # No index is out of range; "wrap" only spares the copy that "raise" makes.
        _FLAT_TABLE.take(indices[:count], out=corrected[rows], mode="wrap")
    # One black pixel top left
    corrected[0][0] = [0, 0, 0]
    return corrected


def encode_jpeg(image) -> bytes:
    """The JPEG file of a colour (BGR), grey or true/false image.

    At quality 75, OpenCV writes the same file as Pillow, byte for byte, in half the time for a
    colour image.
    """
    if image.dtype == bool:
        image = image.astype(np.uint8) * 255
    encoded, content = cv2.imencode(".jpg", image, [cv2.IMWRITE_JPEG_QUALITY, 75])
    if not encoded:
        raise ValueError(f"an image of shape {image.shape} cannot be written as JPEG")
    return content.tobytes()


# Rows of each image that median_image() treats at a time.
_MEDIAN_ROWS = 32


def median_image(images):
    """Pixel by pixel, the value in the middle of a stack of images.

    The same as sorting the stack, about ten times faster: the smallest values are put first, one
    place after the other, and it stops at the middle.
    """
    middle = len(images) // 2
    median = np.empty(images.shape[1:], dtype=images.dtype)
    for start in range(0, images.shape[1], _MEDIAN_ROWS):
        rows = slice(start, start + _MEDIAN_ROWS)
        planes = [image[rows].copy() for image in images]
        spare = np.empty_like(planes[0])
        for place in range(middle + 1):
            for i in range(len(planes) - 1, place, -1):
                np.minimum(planes[i - 1], planes[i], out=spare)
                np.maximum(planes[i - 1], planes[i], out=planes[i])
                planes[i - 1], spare = spare, planes[i - 1]
        median[rows] = planes[middle]
    return median


class FoundObject:
    """An object of the mask of a frame: where it is, and its measures by scikit-image."""

    def __init__(self, image, top, left):
        """Args:
        image (bool array): the pixels of the object in its bounding box
        top, left (int): place of this box in the frame
        """
        height, width = image.shape
        self.bbox = (top, left, top + height, left + width)
        self.slice = (slice(top, top + height), slice(left, left + width))
        # Measured in its box alone: `offset` puts the centroid back in the frame, but not the
        # `bbox` and the `slice` of `region`.
        self.region = skimage.measure.regionprops(image.astype(np.uint8), offset=(top, left))[0]
        # Calculated each time it is read
        self.centroid = self.region.centroid


# In µm. The density of a sample is judged on the objects from this size, whatever the smallest one
# that is kept (DENSITY_FROM_UM in lib/objects/measures.js).
DENSITY_FROM = 20
# What was counted, beside the table of the objects
DENSITY_FILE = "density.json"


def _equivalent_diameter(area):
    """The same calculation as `equivalent_diameter_area` of scikit-image."""
    return (4 * area / np.pi) ** (1 / 2)


def find_objects(mask, min_diameter):
    """The objects of a mask that are large enough, and how many there are of any size.

    An object is a group of pixels that touch, corners included. They come in the order in which
    their first pixels are met, row after row, as skimage.measure.label() numbers them.
    A frame holds a thousand specks for some twenty objects: their outlines tell their size, and
    only those that may be large enough are labelled and measured.

    Args:
        mask (uint8 array): 0 outside of the objects, 255 inside
        min_diameter (float): smallest equivalent diameter kept, in pixels
    """
    outlines, hierarchy = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    found = []
    total = 0
    for i, outline in enumerate(outlines):
        # The outline of a hole has a parent. An object inside of the hole has none.
        if hierarchy[0][i][3] != -1:
            continue
        total += 1
        left, top, width, height = cv2.boundingRect(outline)
        if _equivalent_diameter(width * height) < min_diameter:
            continue
        # The box may also hold pixels of other objects.
        _, labels = cv2.connectedComponents(
            mask[top : top + height, left : left + width], connectivity=8
        )
        x, y = outline[0][0]
        candidate = FoundObject(labels == labels[y - top, x - left], top, left)
        if candidate.region.equivalent_diameter_area >= min_diameter:
            found.append(candidate)
    found.sort(key=lambda item: (item.bbox[0], item.bbox[1] + int(item.region.image[0].argmax())))
    return found, total


@dataclass
class Frame:
    """What the segmentation of one image gives. Nothing of it is written or published yet."""

    name: str
    # Folder of the images of each step
    debug_path: str
    # (path, content) of each file
    files: list[tuple[str, bytes]] = field(default_factory=list)
    # Name and measures of each object, numbered from 0
    objects: list[dict] = field(default_factory=list)  # type: ignore[type-arg]
    # Number of objects from DENSITY_FROM, kept or not
    dense: int = 0
    # Names of the objects that are far out of focus
    soft: list[str] = field(default_factory=list)
    # Whether the measures are in µm
    calibrated: bool = False
    # In seconds
    duration: float = 0.0

    def add_image(self, folder, file_name, image):
        """Keep an image as it is now: it may be drawn on later."""
        self.files.append((os.path.join(folder, file_name), encode_jpeg(image)))


class _Worker(multiprocessing.context.ForkProcess):
    """A process that segments images.

    It goes on when the service is asked to stop, as the segmenter does (main.py). So when one of
    them dies, for lack of memory for example, the others are killed: the run would wait for them
    for ever.
    """

    def terminate(self):
        self.kill()


class _WorkerContext(multiprocessing.context.ForkContext):
    Process = _Worker


# In a process that segments images: the segmenter it works for, and whether the images that still
# wait are of no use any more
_worker_segmenter = None
_worker_skip = None


def _end_with_parent(parent):
    """Ask Linux to kill this process as soon as the one that started it is dead.

    A worker does not see this death and ignores the request to stop: it would keep its memory, and
    the service could not start again before systemd kills it.
    """
    if not sys.platform.startswith("linux"):
        return
    PR_SET_PDEATHSIG = 1
    ctypes.CDLL(None).prctl(PR_SET_PDEATHSIG, signal.SIGKILL)
    if os.getppid() != parent:
        # It died before the request.
        os._exit(1)


def _start_worker(segmenter, skip, parent):
    global _worker_segmenter, _worker_skip
    _end_with_parent(parent)
    _worker_segmenter = segmenter
    _worker_skip = skip


def _work_on(filename):
    if _worker_skip[0]:
        return None
    return _worker_segmenter._segment_frame(filename)


# In MiB: for one image being segmented, with a margin, and left to the rest of the instrument
_MEMORY_PER_FRAME = 250
_MEMORY_LEFT = 700


# In MiB: for the background of an acquisition under way, made of ten whole images beside the
# camera. With less, its images wait until they are all taken.
_MEMORY_DURING_ACQUISITION = 600

# In seconds: between two looks for the next image, and between two words of a wait, for a page that
# opens meanwhile.
_LOOK_EVERY = 0.2
_SPEAK_EVERY = 30


def free_memory_mib() -> int | None:
    """In MiB; None on another system than Linux."""
    try:
        with open("/proc/meminfo") as file:
            sizes = dict(line.split(":") for line in file)
        return int(sizes["MemAvailable"].split()[0]) // 1024
    except (OSError, KeyError, ValueError):
        return None


def frames_at_once(free_memory=None) -> int:
    """How many images to segment at the same time: one per core, if the memory allows it.

    PYTHON_CPU_COUNT lowers the number of cores. `free_memory` is in MiB, by default what the system
    says.
    """
    cores = os.process_cpu_count() or 1
    if free_memory is None:
        free_memory = free_memory_mib()
        if free_memory is None:
            return cores
    return max(1, min(cores, (free_memory - _MEMORY_LEFT) // _MEMORY_PER_FRAME))


def object_name(acq_uuid, frame: str, index: int) -> str:
    """The id of an object, also the name of its image: "<acq>_<frame>_<index>".

    <frame> is the time of the raw frame in UTC, to the microsecond. <acq> is the beginning of
    `acq_uuid`, drawn at random for each acquisition: it tells apart two instruments that take a
    frame in the same microsecond. An acquisition that has none keeps "<frame>_<index>".
    """
    head = acq_uuid[:8] if isinstance(acq_uuid, str) else ""
    if len(head) == 8 and head.isalnum():
        return f"{head}_{frame}_{index}"
    return f"{frame}_{index}"


class SegmenterProcess(multiprocessing.Process):
    """The process of the segmenter: it waits for an order, and carries it out."""

    @logger.catch
    def __init__(self, event, data_path):
        super(SegmenterProcess, self).__init__(name="segmenter")

        logger.info("planktoscope.segmenter is initialising")

        self.stop_event = event
        self.segmenter_client = None
        self.__data_path = data_path
        self.__img_path = os.path.join(data_path, "img/")
        self.__export_path = os.path.join(data_path, "export/")
        self.__objects_root = os.path.join(data_path, "objects/")
        self.__debug_objects_root = os.path.join(data_path, "clean/")
        self.__ecotaxa_path = os.path.join(self.__export_path, "ecotaxa")
        self.__global_metadata = None
        self.__working_path = ""
        self.__no_object_paths = []
        self.__working_obj_path = ""
        self.__density = None
        self.__working_debug_path = ""
        self.__process_id = ""
        self.__flat = None
        # May this run segment several images at the same time? The backend says so with each one.
        self.__several_at_once = False
        # May the images be segmented while they are taken? Asked with each acquisition too.
        self.__during_acquisition = False
        self.__images = None
        self.__last_said = ""
        # Images segmented at the same time, each in its process
        self.__workers = 1
        self.__executor = None
        self.__skip = None
        self.__save_debug_img = True
        self.__process_min_ESD = 20  # µm
        self.__remove_previous_mask = False
        self._interrupt_requested = False

        for path in [
            self.__ecotaxa_path,
            self.__objects_root,
            self.__debug_objects_root,
        ]:
            if not os.path.exists(path):
                os.makedirs(path)

        logger.success("planktoscope.segmenter is initialised and ready to go!")

    def _save_image(self, image, path):
        with open(path, "wb") as file:
            file.write(encode_jpeg(image))

    def _calculate_flat(self, images_list, images_number, images_root_path):
        """The flat: the median of the first images of the list.

        `images_number` of them, or one less: the middle of an even number is not one of them.
        """

        if not images_number % 2:
            images_number -= 1

        if images_number > len(images_list):
            logger.error("The image number can't be bigger than the length of the provided list!")
            images_number = len(images_list)

        logger.debug(f"Opening {images_number} images: {images_list[:images_number]}")
        # One image at a time into the final array: building it from a list would hold every image
        # twice.
        first_image = cv2.imread(os.path.join(images_root_path, images_list[0]))
        images_array = np.empty((images_number, *first_image.shape), dtype=first_image.dtype)
        images_array[0] = first_image
        del first_image

        def read(i):
            images_array[i] = cv2.imread(os.path.join(images_root_path, images_list[i]))

        with ThreadPoolExecutor(self.__workers) as executor:
            # list() raises the error of any image
            list(executor.map(read, range(1, images_number)))

        logger.success("Opening images")

        logger.info("Manual median calc")

        # A new array, so that the images are freed: a view would keep all of them in memory for the
        # whole run.
        flat = np.empty_like(images_array[0])

        def find_median(rows):
            flat[rows] = median_image(images_array[:, rows])

        height = len(flat)
        bands = [slice(start, start + 256) for start in range(0, height, 256)]
        with ThreadPoolExecutor(self.__workers) as executor:
            list(executor.map(find_median, bands))
        self.__flat = flat

        logger.success("Manual median calc")

        return self.__flat

    def _open_and_apply_flat(self, filepath, flat):
        logger.info("Opening images")
        start = time.monotonic()
        image = cv2.imread(filepath)

        logger.success("Opening images")

        logger.info("Flat calc")

        image = divide_by_flat(image, flat)
        logger.debug(time.monotonic() - start)
        logger.success("Flat calc")

        return image

    def _create_mask(self, img, frame):
        logger.info("Starting the mask creation")

        pipeline = [
            "simple_threshold",
            "remove_previous_mask" if self.__remove_previous_mask else "no_op",
            "erode",
            "dilate",
            "close",
            "erode2",
        ]

        mask = img
        content = b""

        for i, transformation in enumerate(pipeline):
            function = getattr(planktoscope.segmenter.operations, transformation)
            previous, mask = mask, function(mask)

            if self.__save_debug_img:
                # no_op gives the same mask back
                if mask is not previous:
                    content = encode_jpeg(mask)
                frame.files.append(
                    (os.path.join(frame.debug_path, f"mask_{i}_{transformation}.jpg"), content)
                )

        logger.success("Mask created")
        return mask

    def _get_color_info(self, bgr_img, mask):
        hsv_img = cv2.cvtColor(bgr_img, cv2.COLOR_BGR2HSV)
        (h_channel, s_channel, v_channel) = cv2.split(hsv_img)
        h_mean = np.mean(h_channel, where=mask)
        s_mean = np.mean(s_channel, where=mask)
        v_mean = np.mean(v_channel, where=mask)
        h_stddev = np.std(h_channel, where=mask)
        s_stddev = np.std(s_channel, where=mask)
        v_stddev = np.std(v_channel, where=mask)
        b_absorbance, g_absorbance, r_absorbance = (
            planktoscope.segmenter.operations.mean_absorbance(bgr_img, mask)
        )
        return {
            "MeanHue": h_mean,
            "MeanSaturation": s_mean,
            "MeanValue": v_mean,
            "StdHue": h_stddev,
            "StdSaturation": s_stddev,
            "StdValue": v_stddev,
            "MeanAbsorbanceRed": r_absorbance,
            "MeanAbsorbanceGreen": g_absorbance,
            "MeanAbsorbanceBlue": b_absorbance,
        }

    def _extract_metadata(self, found, label, pixel_size_um=None):
        """The measures of an object, under the names that EcoTaxa gives them.

        Lengths are in µm and areas in µm² when the size of a pixel is known, in pixels otherwise.
        Places are always in pixels. `label` is the number of the object in the acquisition.
        """
        px = pixel_size_um if pixel_size_um and pixel_size_um > 0 else 1.0
        px2 = px * px

        prop = found.region
        bbox = found.bbox
        # Calculated each time it is read, and it takes long.
        perimeter = prop.perimeter

        return {
            "label": label,
            # The box around the object
            "width": (bbox[3] - bbox[1]) * px,
            "height": (bbox[2] - bbox[0]) * px,
            # Its top left corner
            "bx": bbox[1],
            "by": bbox[0],
            # Its size in pixels, for who draws on the image
            "bw": bbox[3] - bbox[1],
            "bh": bbox[2] - bbox[0],
            # Circularity, the holes being filled
            "circ.": (4 * np.pi * prop.filled_area) / perimeter**2,
            # Without the holes
            "area_exc": prop.area * px2,
            # With the holes
            "area": prop.filled_area * px2,
            # The share of the holes
            "%area": 1 - (prop.area / prop.filled_area),
            # The axes of the ellipse that fits it best
            "major": prop.major_axis_length * px,
            "minor": prop.minor_axis_length * px,
            # Its centre of gravity
            "y": found.centroid[0],
            "x": found.centroid[1],
            "convex_area": prop.convex_area * px2,
            "perim.": perimeter * px,
            "elongation": np.divide(prop.major_axis_length, prop.minor_axis_length),
            # In 1/µm
            "perimareaexc": perimeter / prop.area * (1.0 / px),
            "perimmajor": perimeter / prop.major_axis_length,
            # Circularity, without the holes
            "circex": np.divide(4 * np.pi * prop.area, perimeter**2),
            # In degrees, between the main axis and the x axis of the image
            "angle": prop.orientation / np.pi * 180 + 90,
            "bounding_box_area": prop.bbox_area * px2,
            "eccentricity": prop.eccentricity,
            # The diameter of the disc of the same area
            "equivalent_diameter": prop.equivalent_diameter * px,
            "euler_number": prop.euler_number,
            "extent": prop.extent,
            "local_centroid_col": prop.local_centroid[1],
            "local_centroid_row": prop.local_centroid[0],
            "solidity": prop.solidity,
        }

    def _slice_image(self, img, mask, frame):
        """Find the objects of an image and cut them out of it. `frame` receives them."""

        def __augment_slice(dim_slice, max_dims, size=10):
            dim_slice = list(dim_slice)
            for i in range(2):
                if dim_slice[i].start < size:
                    dim_slice[i] = slice(0, dim_slice[i].stop)
                else:
                    dim_slice[i] = slice(dim_slice[i].start - size, dim_slice[i].stop)

            for i in range(2):
                if dim_slice[i].stop + size == max_dims[i]:
                    dim_slice[i] = slice(dim_slice[i].start, max_dims[i])
                else:
                    dim_slice[i] = slice(dim_slice[i].start, dim_slice[i].stop + size)

            dim_slice = tuple(dim_slice)
            return dim_slice

        pixel_size = self.__global_metadata.get("process_pixel", None)
        try:
            pixel_size = float(pixel_size) if pixel_size is not None else None
        except (ValueError, TypeError):
            pixel_size = None
        if pixel_size and pixel_size > 0:
            min_esd_pixels = self.__process_min_ESD / pixel_size
        else:
            # Without a calibration, the smallest size is taken as pixels.
            min_esd_pixels = self.__process_min_ESD
            logger.warning(
                f"No valid process_pixel calibration — using min ESD of {min_esd_pixels} as pixels"
            )
        logger.debug(
            f"Min ESD filter: {self.__process_min_ESD} µm = {min_esd_pixels:.1f} px "
            f"(process_pixel={pixel_size})"
        )

        density_from = DENSITY_FROM / (pixel_size if pixel_size and pixel_size > 0 else 1)
        objects, labels_number = find_objects(mask, min(min_esd_pixels, density_from))
        sizes = [found.region.equivalent_diameter_area for found in objects]
        frame.dense = int(sum(size >= density_from for size in sizes))
        objects = [
            found for found, size in zip(objects, sizes, strict=True) if size >= min_esd_pixels
        ]
        object_number = len(objects)
        logger.debug(f"Found {labels_number} labels, or {object_number} after size filtering")

        if pixel_size is None or pixel_size <= 0:
            if objects:
                logger.warning(
                    "No valid process_pixel calibration found — measurements will be in pixel units"
                )
            pixel_size = None
        frame.calibrated = pixel_size is not None

        for i, found in enumerate(objects):
            region = found.region

            obj_image = img[found.slice]
            colors = self._get_color_info(obj_image, region.filled_image)
            metadata = self._extract_metadata(found, i, pixel_size_um=pixel_size)

            # The mask keeps the background of the box out of the measure.
            blur_laplacian = planktoscope.segmenter.operations.calculate_blur(
                obj_image, mask=region.filled_image
            )
            metadata["blur_laplacian"] = blur_laplacian

            threshold_value = planktoscope.segmenter.operations.get_last_threshold_value()
            if threshold_value is not None:
                metadata["threshold"] = threshold_value

            # The outline in pixels of the whole image, for who draws on it: a JSON list of [x, y]
            obj_contours, _ = cv2.findContours(
                np.uint8(region.filled_image),
                mode=cv2.RETR_EXTERNAL,
                method=cv2.CHAIN_APPROX_SIMPLE,
            )
            if obj_contours:
                min_row, min_col = found.bbox[0], found.bbox[1]
                poly = obj_contours[0].reshape(-1, 2)
                metadata["contour"] = json.dumps(
                    [[int(p[0] + min_col), int(p[1] + min_row)] for p in poly]
                )

            object_id = object_name(self.__global_metadata.get("acq_uuid"), frame.name, i)
            if planktoscope.segmenter.operations.is_soft(obj_image, region.filled_image):
                frame.soft.append(object_id)

            # Cut again, with a margin
            obj_image = img[__augment_slice(found.slice, mask.shape, 10)]
            frame.add_image(self.__working_obj_path, f"{object_id}.jpg", obj_image)

            if self.__save_debug_img:
                frame.add_image(frame.debug_path, f"obj_{i}_mask.jpg", region.filled_image)

            frame.objects.append({"name": object_id, "metadata": {**metadata, **colors}})

        if self.__save_debug_img:
            if object_number:
                for found in objects:
                    region = found.region
                    tagged_image = cv2.drawMarker(
                        img,
                        (int(found.centroid[1]), int(found.centroid[0])),
                        (0, 0, 255),
                        cv2.MARKER_CROSS,
                    )
                    tagged_image = cv2.rectangle(
                        tagged_image,
                        pt1=found.bbox[-3:-5:-1],
                        pt2=found.bbox[-1:-3:-1],
                        color=(150, 0, 200),
                        thickness=1,
                    )
                    contours, hierarchy = cv2.findContours(
                        np.uint8(region.image),
                        mode=cv2.RETR_TREE,
                        method=cv2.CHAIN_APPROX_NONE,
                    )
                    tagged_image = cv2.drawContours(
                        tagged_image,
                        contours,
                        -1,
                        (238, 130, 238),
                        thickness=1,
                        offset=(found.bbox[1], found.bbox[0]),
                    )
                frame.add_image(frame.debug_path, "tagged.jpg", tagged_image)
            else:
                frame.add_image(frame.debug_path, "tagged.jpg", img)

    def _start_workers(self):
        """Start the processes that segment the images.

        Processes and not threads: the measures are for a large part Python code, of which a process
        runs one thread at a time. They are forked: they have the settings of this run, and share
        the memory of the flat.
        """
        memory = mmap.mmap(-1, self.__flat.nbytes)
        shared_flat = np.frombuffer(memory, self.__flat.dtype).reshape(self.__flat.shape)
        shared_flat[:] = self.__flat
        self.__flat = shared_flat
        # One byte, 1 to give up the images that were handed over in advance and can no longer be
        # cancelled. It has no lock: a worker that dies cannot keep it.
        self.__skip = mmap.mmap(-1, 1)
        self.__executor = ProcessPoolExecutor(
            self.__workers,
            mp_context=_WorkerContext(),
            initializer=_start_worker,
            initargs=(self, self.__skip, os.getpid()),
        )

    def _segment_frame(self, filename):
        """Segment one image, with the flat as it is now.

        This may run in another process: nothing that changes here is seen by the segmenter, but the
        Frame returned.
        """
        start = time.monotonic()
        name = os.path.splitext(filename)[0]
        logger.info(f"Starting work on {name}")
        frame = Frame(name, os.path.join(self.__working_debug_path, name))

        img = self._open_and_apply_flat(os.path.join(self.__working_path, filename), self.__flat)
        if self.__save_debug_img:
            frame.add_image(frame.debug_path, "cleaned_image.jpg", img)
        mask = self._create_mask(img, frame)
        self._slice_image(img, mask, frame)

        frame.duration = time.monotonic() - start
        return frame

    def _record_frame(self, frame, start_count):
        """Write the files of a segmented image, then record and publish its objects.

        `start_count`: how many were found in the images before it.
        """
        logger.debug(f"The debug objects path is {frame.debug_path}")
        if self.__save_debug_img:
            os.makedirs(frame.debug_path, exist_ok=True)
        for path, content in frame.files:
            with open(path, "wb") as file:
                file.write(content)

        if frame.objects and frame.calibrated:
            self.__global_metadata["process_pixel_applied"] = True

        for found in frame.objects:
            # Numbered through the whole acquisition
            found["metadata"]["label"] += start_count

            self.segmenter_client.client.publish(
                "status/segmenter/object_id",
                f'{{"object_id":"{found["metadata"]["label"]}"}}',
            )
            self.segmenter_client.client.publish(
                "status/segmenter/metric",
                json.dumps(found, cls=planktoscope.segmenter.encoder.NpEncoder),
            )
            self.__global_metadata.setdefault("objects", []).append(found)

    def _check_for_stop(self):
        """Whether a stop was asked for since the run began."""
        if self._interrupt_requested:
            return True
        if self.segmenter_client.new_message_received():
            peek = self.segmenter_client.msg
            if peek and peek.get("payload", {}).get("action") == "stop":
                logger.info("Stop requested during active segmentation")
                self.segmenter_client.read_message()
                self._interrupt_requested = True
                return True
        return False

    def _say(self, status):
        """Publish where the segmentation is."""
        self.__last_said = json.dumps({"status": status})
        self.segmenter_client.client.publish("status/segmenter", self.__last_said)

    def _say_found(self, images, objects, frame):
        """Publish how many objects are kept so far, in how many images.

        With the pictures of those of `frame`, the last image, by their path in the folder of the
        data: the newest first.
        """
        folder = os.path.relpath(self.__working_obj_path, self.__data_path)
        found = {
            "path": self.__working_path,
            "images": images,
            "objects": objects,
            "pictures": [f"{folder}/{one['name']}.jpg" for one in reversed(frame.objects)],
        }
        self.segmenter_client.client.publish("status/segmenter/found", json.dumps(found))

    def _wait_for_images(self, count) -> bool:
        """Wait until `count` images are taken, and say whether they are.

        Not when the acquisition is over before, nor when the segmentation is asked to stop.
        """
        images = self.__images
        spoken = time.monotonic()
        while len(images.names) < count and not images.over:
            images.look()
            if len(images.names) >= count or images.over:
                break
            if self._check_for_stop():
                return False
            if time.monotonic() - spoken > _SPEAK_EVERY:
                # A pause can last for hours.
                spoken = time.monotonic()
                self.segmenter_client.client.publish("status/segmenter", self.__last_said)
            time.sleep(_LOOK_EVERY)
        return len(images.names) >= count

    def _may_segment_several(self) -> bool:
        # When the mask of the previous image is removed, the images wait for each other.
        return self.__several_at_once and not self.__remove_previous_mask

    def _all_images_are_taken(self, opencv_threads, left):
        """The acquisition is over, and the camera needs the cores no more: catch up."""
        workers = frames_at_once() if self._may_segment_several() else 1
        # Starting them takes as long as a few images.
        if workers > 1 and left > 2 * workers:
            logger.info(f"The acquisition is over: segmenting {workers} images at a time")
            self.__workers = workers
            self._start_workers()
        else:
            cv2.setNumThreads(opencv_threads)

    def _pipe(self, ecotaxa_export):
        during = not self.__images.over
        # One image at a time while the camera, the pump and the pages need the other cores
        self.__workers = frames_at_once() if self._may_segment_several() and not during else 1
        logger.info(f"Segmenting {self.__workers} images at a time")
        opencv_threads = cv2.getNumThreads()
        if self.__workers > 1 or during:
            # Each core has its own image: OpenCV must not share each of them out too.
            # Before the processes start, as its threads do not follow into them.
            cv2.setNumThreads(1)
        try:
            self._segment_images(opencv_threads)
        finally:
            if self.__executor is not None:
                self.__skip[0] = 1
                self.__executor.shutdown(cancel_futures=True)
                self.__executor = None
            cv2.setNumThreads(opencv_threads)
            self.__flat = None

        if during:
            if not self.__images.over:
                logger.info("Stopped before the end of the acquisition: nothing to export yet")
                return
            # Its number of images and its volumes were not known before.
            found = {
                key: self.__global_metadata[key]
                for key in ("process_pixel_applied", "objects")
                if key in self.__global_metadata
            }
            started = self.__global_metadata["process_datetime"]
            self.__global_metadata = {**self._describe(self._read_metadata(), started), **found}

        if ecotaxa_export:
            if "objects" in self.__global_metadata:
                self._write_density()
                archive = export_archive_path(
                    self.__ecotaxa_path,
                    self.__global_metadata["sample_id"],
                    self.__global_metadata["acq_id"],
                    self.__global_metadata.get("acq_uuid"),
                )
                logger.info(f"The archive is {archive}")
                if planktoscope.segmenter.ecotaxa.ecotaxa_export(
                    archive,
                    self.__global_metadata,
                    self.__working_obj_path,
                    keep_files=True,
                ):
                    logger.success("Ecotaxa archive export completed for this folder")
                else:
                    logger.error("The ecotaxa export could not be completed")
            else:
                logger.info("There are no objects to export")
                # Said at the end of the run: there is no archive and no table to show it.
                self.__no_object_paths.append(self.__working_path)
        else:
            logger.info("We are not creating the ecotaxa output archive for this folder")

    def _write_density(self):
        """Write what the checks of Validation take, and that is not in the table.

        The table is the one that is given to EcoTaxa: this is beside it, for lib/storage/density.js.
        It is written before the table and names its run: beside the table of another one, it is
        not read.
        """
        path = os.path.join(self.__working_obj_path, DENSITY_FILE)
        with open(path, "w") as density_file:
            json.dump(
                {"process_datetime": self.__global_metadata["process_datetime"], **self.__density},
                density_file,
            )

    def _segment_images(self, opencv_threads):
        """Segment the images of the working path, several at the same time.

        The results are recorded one image after the other: the numbers, the files and the messages
        are those of one image at a time.
        While the images are being taken, each calculation waits for those it needs: the flat, for
        the ten it is made of, or for the end of the acquisition when there are fewer.
        """
        logger.info("Finding images")
        catching_up = not self.__images.over
        self._say("Calculating flat")
        self._wait_for_images(10)
        if self._interrupt_requested:
            self.__density = {"objects": 0, "images": 0, "soft": []}
            return
        # Of an acquisition under way, it grows.
        images_list = self.__images.names

        logger.debug(f"Images found are {images_list}")
        images_count = len(images_list)
        if images_count == 0:
            logger.error(
                "There is no image to run the segmentation on. Please check your selection."
            )
            raise FileNotFoundError
        else:
            logger.debug(f"We found {images_count} images, good luck!")

        first_start = time.monotonic()
        self.__mask_to_remove = None
        total_objects = 0
        # How many objects from DENSITY_FROM, in how many images, empty ones included
        dense_objects = dense_images = 0
        soft: list[str] = []
        average_objects = 0
        recalculate_flat = True
        if recalculate_flat:
            recalculate_flat = False
            if images_count < 10:
                self._calculate_flat(images_list[0:images_count], images_count, self.__working_path)
            else:
                self._calculate_flat(images_list[0:10], 10, self.__working_path)

            if self.__save_debug_img:
                self._save_image(
                    self.__flat,
                    os.path.join(self.__working_debug_path, "flat_color.jpg"),
                )

        if self.__workers > 1:
            self._start_workers()

        average_time = 0

        frames: deque[Future[Frame]] = deque()

        for i in itertools.count():
            if self._check_for_stop() or not self._wait_for_images(i + 1):
                break
            if catching_up and self.__images.over:
                catching_up = False
                self._all_images_are_taken(opencv_threads, len(images_list) - i)

            filename = images_list[i]
            self._say(f"Segmenting image {filename}, image {i + 1}/{self.__images.expected}")

            if recalculate_flat:
                recalculate_flat = False
                # The next ten after this one, or none more: only then is it known which to take
                self._wait_for_images(i + 11)
                if self._interrupt_requested:
                    break
                # The next images were started with the former flat. None may be under way
                # when it changes.
                if frames:
                    self.__skip[0] = 1
                    wait([future for future in frames if not future.cancel()])
                    self.__skip[0] = 0
                    frames.clear()
                shared_flat = self.__flat
                if len(images_list) == 10:
                    self._calculate_flat(images_list, 10, self.__working_path)
                elif i > (len(images_list) - 11):
                    # Too close to the end for the next ten: the ten before, or the first ten in a
                    # run of fewer than 20
                    previous = images_list[i - 10 : i] or images_list[0:10]
                    self._calculate_flat(previous, 10, self.__working_path)
                else:
                    self._calculate_flat(images_list[i : i + 10], 10, self.__working_path)
                if self.__executor is not None:
                    shared_flat[:] = self.__flat
                    self.__flat = shared_flat
                if self.__save_debug_img:
                    self._save_image(
                        self.__flat,
                        os.path.join(self.__working_debug_path, f"flat_color_{i}.jpg"),
                    )

            if self.__executor is None:
                frame = self._segment_frame(filename)
            else:
                # This one, then the next ones: only a few, for their results stay in memory, and
                # are lost when the flat is calculated again
                ahead = 2 * self.__workers
                for next_filename in images_list[i + len(frames) : i + ahead]:
                    frames.append(self.__executor.submit(_work_on, next_filename))
                frame = frames.popleft().result()
            self._record_frame(frame, total_objects)
            dense_objects += frame.dense
            dense_images += 1
            soft += frame.soft

            total_objects += len(frame.objects)
            self._say_found(i + 1, total_objects, frame)
            # From DENSITY_FROM: the flat does not change with the smallest object kept
            objects_count = frame.dense
            # Many more objects than before: the flow cell may have moved, and the flat changes with
            # it. This image keeps the former one.
            if average_objects != 0 and objects_count > average_objects + 20:
                logger.debug(
                    f"We need to recalculate a flat since we have {objects_count} new objects instead of the average of {average_objects}"
                )
                recalculate_flat = True
            average_objects = (average_objects * i + objects_count) / (i + 1)

            delay = frame.duration
            average_time = (average_time * i + delay) / (i + 1)
            logger.success(
                f"Work on {frame.name} is OVER! Done in {delay}s, average time is {average_time}s, average number of objects is {average_objects}"
            )
            logger.success(
                f"We also found {len(frame.objects)} objects in this image, at a rate of {len(frame.objects) / delay} objects per second"
            )
            logger.success(f"So far we found {total_objects} objects")

        self.__density = {"objects": dense_objects, "images": dense_images, "soft": soft}
        images_count = len(images_list)

        total_duration = (time.monotonic() - first_start) / 60
        logger.success(
            f"{images_count} images done in {total_duration} minutes, or an average of {average_time}s per image or {total_duration * 60 / images_count}s per image"
        )
        logger.success(
            f"We also found {total_objects} objects, or an average of {total_objects / (total_duration * 60)}objects per second"
        )

    def segment_all(self, paths: list, force=False, ecotaxa_export=True):
        """Segment these folders and all the folders inside of them."""
        img_paths = []
        for path in paths:
            for x in os.walk(path):
                if x[0] not in img_paths:
                    img_paths.append(x[0])
        self.segment_list(img_paths, force, ecotaxa_export)

    def segment_list(self, path_list: list, force=False, ecotaxa_export=True):
        """Segment the acquisitions of these folders.

        Those that are not segmented yet, or all of them with `force`. `ecotaxa_export`: write the
        archive too.
        """
        logger.info(f"The pipeline will be run in {len(path_list)} directories")
        logger.debug(f"Those are {path_list}")

        # A stop that was asked for before this run is not for it.
        while self.segmenter_client.new_message_received():
            self.segmenter_client.read_message()
        self._interrupt_requested = False
        self.__no_object_paths = []

        self.__process_uuid = str(uuid4())

        if self.__process_id == "":
            self.__process_id = self.__process_uuid

        logger.info(f"The process_uuid of this run is {self.__process_uuid}")
        logger.info(f"The process_id of this run is {self.__process_id}")
        exception = None

        for path in path_list:
            if self._check_for_stop():
                logger.info("Stop honored — skipping remaining paths")
                break
            logger.debug(f"{path}: Checking for the presence of metadata.json")
            if self.__during_acquisition or os.path.exists(os.path.join(path, "metadata.json")):
                logger.debug(f"{path}: Checking for the presence of done.txt or forcing({force})")
                if os.path.exists(os.path.join(path, "done.txt")) and not force:
                    logger.debug(f"Moving to the next folder, {path} has already been segmented")
                else:
                    try:
                        self.segment_path(path, ecotaxa_export)
                    except Exception as e:
                        logger.error(f"There was an error while segmenting {path}")
                        exception = e
            else:
                logger.debug(f"Moving to the next folder, {path} has no metadata.json")
        # QoS 1: when the link to the broker is cut, the end of the run is told on the next one.
        if exception is None:
            if self._interrupt_requested:
                self.segmenter_client.client.publish(
                    "status/segmenter", '{"status":"Interrupted"}', qos=1
                )
            else:
                if self.__no_object_paths:
                    self.segmenter_client.client.publish(
                        "status/segmenter",
                        json.dumps({"status": "Done", "no_objects": self.__no_object_paths}),
                        qos=1,
                    )
                else:
                    self.segmenter_client.client.publish(
                        "status/segmenter", '{"status":"Done"}', qos=1
                    )
        else:
            self.segmenter_client.client.publish(
                "status/segmenter",
                json.dumps(
                    {"status": f"An exception was raised during the segmentation: {exception}."}
                ),
                qos=1,
            )
        self.__process_id = ""

    def _images_of(self, path):
        """The images to segment: those stored, or those of the acquisition under way."""
        described = os.path.join(path, "metadata.json")
        if not self.__during_acquisition or os.path.exists(described):
            return StoredImages(path)
        try:
            images = ImagesBeingTaken(path)
        except ValueError:
            if os.path.exists(described):
                return StoredImages(path)  # it has just ended
            raise
        free = free_memory_mib()
        if free is None or free >= _MEMORY_DURING_ACQUISITION:
            return images
        logger.warning(f"Only {free} MiB are free: the images wait until all are taken")
        self.__images = images
        self._say("Calculating flat")
        with contextlib.suppress(OrderChanged):
            self._wait_for_images(float("inf"))
        return images if self._interrupt_requested else StoredImages(path)

    def _read_metadata(self):
        """What the imager wrote about the acquisition, at its end."""
        path = os.path.join(self.__working_path, "metadata.json")
        logger.info(f"Loading the metadata file {path}")
        with open(path, "r") as config_file:
            return json.load(config_file)

    def _describe(self, metadata, started):
        """What the export says of the acquisition and of this segmentation, its objects aside.

        `started`: when this segmentation did, in UTC.
        """
        logger.debug(f"Configuration loaded is {metadata}")
        # What is written in the table for EcoTaxa
        metadata = {
            key: value
            for key, value in metadata.items()
            if key.startswith(("acq", "sample", "object", "process", "calibration"))
        }
        project = metadata["sample_project"].replace(" ", "_")
        sample = metadata["sample_id"].replace(" ", "_")

        metadata["process_datetime"] = started
        metadata["process_uuid"] = self.__process_uuid
        metadata["process_id"] = f"{project}_{sample}_{self.__process_id}"
        # The one of this segmentation: the acquisition may hold that of an earlier one.
        metadata["process_min_ESD"] = self.__process_min_ESD

        # Written by hand: these are the steps of _create_mask() and the kernels of operations.py,
        # and change with them.
        metadata["process_1st_operation"] = {
            "type": "remove_background",
            "parameters": {"type": "flat"},
        }
        metadata["process_2nd_operation"] = {
            "type": "simple_threshold",
            "parameters": {"algorithm": "THRESH_TRIANGLE"},
        }
        metadata["process_3rd_operation"] = {
            "type": "remove_previous_mask" if self.__remove_previous_mask else "no_op",
            "parameters": {},
        }
        metadata["process_4th_operation"] = {
            "type": "erode",
            "parameters": {"kernel_size": 2, "kernel_shape": "rectangle"},
        }
        metadata["process_5th_operation"] = {
            "type": "dilate",
            "parameters": {"kernel_size": 8, "kernel_shape": "ellipse"},
        }
        metadata["process_6th_operation"] = {
            "type": "close",
            "parameters": {"kernel_size": 8, "kernel_shape": "ellipse"},
        }
        metadata["process_7th_operation"] = {
            "type": "erode",
            "parameters": {"kernel_size": 8, "kernel_shape": "ellipse"},
        }
        return metadata

    def segment_path(self, path, ecotaxa_export):
        """Segment one acquisition."""
        self.__working_path = path
        self.__images = self._images_of(path)
        metadata = self._read_metadata() if self.__images.over else self.__images.metadata
        self.__global_metadata = self._describe(metadata, datetime.datetime.utcnow().isoformat())

        # An acquisition has the same place under each folder: "2020-10-17/5/5".

        sample_path = os.path.relpath(self.__working_path, self.__img_path)

        logger.debug(f"base obj path is {self.__objects_root}")
        logger.debug(f"sample path is {sample_path}")

        self.__working_obj_path = os.path.join(self.__objects_root, sample_path)

        logger.debug(f"The working objects path is {self.__working_obj_path}")

        self.__working_debug_path = os.path.join(self.__debug_objects_root, sample_path)

        logger.debug(f"The debug objects path is {self.__working_debug_path}")

        created = []
        for folder in [self.__working_obj_path, self.__working_debug_path]:
            if not os.path.exists(folder):
                os.makedirs(folder)
                created.append(folder)

        logger.info(f"Starting the pipeline in {path}")

        try:
            self._pipe(ecotaxa_export)
        except OrderChanged:
            # The numbers of the objects follow the order of the images. All are there now.
            logger.warning(f"The order of the images in {path} changed: segmenting them again")
            for folder in created:
                shutil.rmtree(folder)
            return self.segment_path(path, ecotaxa_export)
        except Exception as e:
            logger.exception(f"There was an error in the pipeline {e}")
            raise e

        if self._interrupt_requested:
            logger.info(f"Pipeline interrupted by user for {path}, not marking as done")
        else:
            with open(os.path.join(self.__working_path, "done.txt"), "w") as done_file:
                done_file.writelines(datetime.datetime.utcnow().isoformat())
            # Beside done.txt, for the interface to still say it when the person comes back
            # (lib/storage/db.js). A run that finds objects removes it.
            marker_path = os.path.join(self.__working_path, "no_objects.txt")
            if self.__working_path in self.__no_object_paths:
                with open(marker_path, "w") as marker_file:
                    marker_file.write(datetime.datetime.now(datetime.UTC).isoformat())
            elif os.path.exists(marker_path):
                os.remove(marker_path)
            logger.info(f"Pipeline has been run for {path}")

        return True

    def _publish_running(self, running: bool) -> None:
        """Say whether a segmentation is under way, on a topic that the broker keeps.

        A backend that has just started knows then whether the files may be in use. status/segmenter
        is not kept: the "Done" of a run would be taken for the end of the next one.
        """
        self.segmenter_client.client.publish(
            "status/segmenter/running", json.dumps({"running": running}), qos=1, retain=True
        )

    @logger.catch
    def treat_message(self):
        last_message = {}
        if self.segmenter_client.new_message_received():
            logger.info("We received a new message")
            last_message = self.segmenter_client.msg["payload"]
            logger.debug(last_message)
            self.segmenter_client.read_message()

        if "action" in last_message:
            if last_message["action"] == "segment":
                if "settings" in last_message:
                    settings = last_message["settings"]

                    force = settings.get("force", False)

                    recursive = settings.get("recursive", True)

                    ecotaxa_export = settings.get("ecotaxa", True)

                    self.__save_debug_img = settings.get("keep", True)

                    if "process_id" in last_message["settings"]:
                        self.__process_id = settings["process_id"]

                    self.__process_min_ESD = settings.get("process_min_ESD", 20)

                    self.__remove_previous_mask = settings.get("remove_previous_mask", False)

                    # The same results, sooner; one image at a time unless it is asked
                    self.__several_at_once = settings.get("several_at_once") is True

                    # Its images may still be being taken: the same results again
                    self.__during_acquisition = settings.get("during_acquisition") is True

                path = last_message["path"] if "path" in last_message else None

                self.segmenter_client.client.publish(
                    "status/segmenter", '{"status":"Started"}', qos=1
                )
                self._publish_running(True)
                try:
                    if path:
                        if recursive:
                            self.segment_all(path, force, ecotaxa_export)
                        else:
                            self.segment_list(path, force, ecotaxa_export)
                    else:
                        self.segment_all(self.__img_path, force, ecotaxa_export)
                finally:
                    self._publish_running(False)

            elif last_message["action"] == "stop":
                logger.info("The segmentation has been interrupted.")

                self.segmenter_client.client.publish(
                    "status/segmenter", '{"status":"Interrupted"}', qos=1
                )

            elif last_message["action"] != "":
                logger.warning(f"We did not understand the received request {last_message}")

    @logger.catch
    def run(self):
        logger.info(f"The segmenter control thread has been started in process {os.getpid()}")

        self.segmenter_client = planktoscope.mqtt.MQTT_Client(
            topic="segmenter/#", name="segmenter_client"
        )

        self._publish_running(False)
        self.segmenter_client.client.publish("status/segmenter", '{"status":"Ready"}', qos=1)

        logger.success("Segmenter is READY!")

        while not self.stop_event.is_set():
            self.treat_message()
            time.sleep(0.5)

        logger.info("Shutting down the segmenter process")
        self.segmenter_client.client.publish("status/segmenter", '{"status":"Dead"}')
        self.segmenter_client.shutdown()
        logger.success("Segmenter process shut down! See you!")
