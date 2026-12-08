"""validateImage() in figure 5.4.6: the checks on XR-03 and XR-05, with the XR-06 to XR-09
messages. Each rejection names what was found and what is allowed (D2 in DECISIONS.md)."""

import io
import warnings
from dataclasses import dataclass

from PIL import Image

from app.core.errors import AppError

MAX_MEGABYTES = 10
MAX_BYTES = MAX_MEGABYTES * 1024 * 1024
MIN_SIDE = 1024
# Larger images are refused as damaged, so a small file cannot fill the server's memory.
Image.MAX_IMAGE_PIXELS = 100_000_000

# What Pillow raises for a damaged, cut-off or oversized image.
UNREADABLE = (
    OSError,
    SyntaxError,
    ValueError,
    Image.DecompressionBombError,
    Image.DecompressionBombWarning,
)
FORMATS = {"PNG": ("png",), "JPEG": ("jpg", "jpeg")}
CONTENT_TYPES = {"PNG": "image/png", "JPEG": "image/jpeg"}
DAMAGED = (
    "The file could not be opened as an image. It may be damaged or only partly copied. "
    "Export it again and retry."
)


@dataclass(frozen=True)
class CheckedImage:
    image_format: str  # "PNG" or "JPEG", as stored in ChestXRay.image_format
    extension: str
    width: int
    height: int


def _reject(code: str, message: str) -> AppError:
    return AppError(422, code, message)


def _find_format(data: bytes) -> str | None:
    """The real file type, from the file's first bytes, whatever its name says."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if data.startswith(b"\xff\xd8\xff"):
        return "JPEG"
    if data[128:132] == b"DICM":
        return "DICOM"
    return None


def check_format(file_name: str, data: bytes) -> tuple[str, str]:
    """XR-06. The extension and the real file type must agree."""
    extension = file_name.rpartition(".")[2].lower() if "." in file_name else ""
    found = _find_format(data)
    if found == "DICOM" or extension in ("dcm", "dicom"):
        raise _reject(
            "UNSUPPORTED_FORMAT", "This is a DICOM file. Chest X-rays must be PNG or JPEG."
        )
    # Named .png or .jpg but not readable as either: treated as damaged (XR-09), because
    # "must be PNG or JPEG" would contradict the name (DECISIONS.md, 9 Dec 2026).
    if found is None and any(extension in names for names in FORMATS.values()):
        raise _reject("DAMAGED_FILE", DAMAGED)
    if found is None:
        shown = f"a .{extension} file" if extension else "not an image file"
        raise _reject("UNSUPPORTED_FORMAT", f"This is {shown}. Chest X-rays must be PNG or JPEG.")
    if extension not in FORMATS[found]:
        raise _reject(
            "UNSUPPORTED_FORMAT",
            f"The file is a {found} image but its name ends in .{extension or '(nothing)'}. "
            f"Rename it to .{FORMATS[found][0]} and retry.",
        )
    return found, extension


def check_size(size: int) -> None:
    """XR-07."""
    if size > MAX_BYTES:
        found = f"{size / (1024 * 1024):.1f} MB"
        raise _reject(
            "FILE_TOO_LARGE",
            f"The file is {found}. Chest X-rays must be {MAX_MEGABYTES} MB or smaller.",
        )


def check_image(file_name: str, data: bytes) -> CheckedImage:
    """All the checks, in the order XR-05 shows them."""
    check_size(len(data))
    image_format, extension = check_format(file_name, data)
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as image:
                image.load()  # decodes every pixel, so a cut-off file fails here (XR-08)
                width, height = image.size
    except UNREADABLE as error:
        raise _reject("DAMAGED_FILE", DAMAGED) from error
    if min(width, height) < MIN_SIDE:
        raise _reject(
            "RESOLUTION_TOO_LOW",
            f"The image is {width} × {height} px. "
            f"Chest X-rays must be at least {MIN_SIDE} × {MIN_SIDE} px.",
        )
    return CheckedImage(image_format, extension, width, height)
