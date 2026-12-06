"""getPatientScans() and viewXRay() in figure 5.4.6: a patient's chest X-rays (XR-01), one X-ray
with its details (XR-12), its image and a small preview (UC-07, SFR-008). Only the radiologist
who added the patient, or the Head Radiologist, can see them (UC-05)."""

import io
import re
import threading
from collections import OrderedDict
from collections.abc import Sequence
from dataclasses import dataclass

from PIL import Image
from sqlalchemy import String, cast, select
from sqlalchemy.orm import Session

from app.core.display_ids import format_xray_id
from app.core.errors import AppError
from app.models import ActivityLog, AppUser, ChestXRay, Patient
from app.services import xray_storage
from app.services.activity_service import ActivityType, record_view
from app.services.patient_service import get_row
from app.services.xray_checks import CONTENT_TYPES

XRAY_ID_FORMAT = r"XR-[0-9]{5}"
THUMBNAIL_SIDE = 480
# About 30 KB each, so a few megabytes at most.
THUMBNAILS_KEPT = 200
_thumbnails: OrderedDict[str, bytes] = OrderedDict()
_thumbnails_lock = threading.Lock()


@dataclass(frozen=True)
class XRayRow:
    xray: ChestXRay
    file_name: str
    uploaded_by: str | None
    size: int


def get_uploads(session: Session, patient: Patient) -> dict[str, tuple[str, str]]:
    """The file name and who uploaded each X-ray, by XR- ID, from the upload log entries
    ("XR-00311 · Ayesha Khan · scan.png"): ChestXRay has no column for them (D19)."""
    entries = session.execute(
        select(ActivityLog.details, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ActivityLog.user_id)
        .where(
            ActivityLog.patient_id == patient.patient_id,
            ActivityLog.activity_type == ActivityType.UPLOADED_CHEST_XRAY,
        )
    ).all()
    uploads = {}
    for details, full_name in entries:
        display_id, _, rest = details.partition(" · ")
        uploads[display_id] = (rest.rpartition(" · ")[2], full_name)
    return uploads


def _row(xray: ChestXRay, uploads: dict[str, tuple[str, str]], size: int) -> XRayRow:
    file_name, uploaded_by = uploads.get(format_xray_id(xray.xray_id), ("", None))
    return XRayRow(xray, file_name or format_xray_id(xray.xray_id), uploaded_by, size)


def list_xrays(session: Session, user: AppUser, display_id: str) -> Sequence[XRayRow]:
    """XR-01, newest first."""
    patient = get_row(session, user, display_id)[0]
    xrays = session.scalars(
        select(ChestXRay)
        .where(ChestXRay.patient_id == patient.patient_id)
        .order_by(ChestXRay.uploaded_at.desc(), ChestXRay.xray_id)
    ).all()
    uploads = get_uploads(session, patient)
    sizes = xray_storage.get_sizes(patient.patient_id) if xrays else {}
    return [_row(xray, uploads, sizes.get(xray.image_path, 0)) for xray in xrays]


def find_xray(
    session: Session, user: AppUser, display_id: str, xray_display_id: str
) -> tuple[ChestXRay, Patient]:
    patient = get_row(session, user, display_id)[0]
    xray = None
    if re.fullmatch(XRAY_ID_FORMAT, xray_display_id):
        xray = session.scalar(
            select(ChestXRay).where(
                ChestXRay.patient_id == patient.patient_id,
                cast(ChestXRay.xray_id, String).endswith(xray_display_id[-5:]),
            )
        )
    if xray is None:
        raise AppError(404, "NOT_FOUND", "Chest X-ray not found.")
    return xray, patient


def _read_size(xray: ChestXRay) -> tuple[int, int, int]:
    """The file's size, and the image's width and height, from its first bytes if they hold
    them, or else from the whole file."""
    start, size = xray_storage.load_start(xray.image_path)
    for data in (start, None):
        try:
            data = data if data is not None else xray_storage.load(xray.image_path)
            with Image.open(io.BytesIO(data)) as image:
                return size, *image.size
        except (OSError, SyntaxError, ValueError):
            continue
    raise AppError(503, "IMAGE_UNAVAILABLE", xray_storage.NOT_LOADED)


def view_xray(
    session: Session, user: AppUser, display_id: str, xray_display_id: str
) -> tuple[XRayRow, Patient, tuple[int, int]]:
    """viewXRay(): XR-12. Opening the viewer is logged as "Viewed chest X-ray" (DECISIONS.md)."""
    xray, patient = find_xray(session, user, display_id, xray_display_id)
    size, width, height = _read_size(xray)
    record_view(
        session,
        user.user_id,
        ActivityType.VIEWED_CHEST_XRAY,
        f"{format_xray_id(xray.xray_id)} · {patient.patient_name}",
        patient.patient_id,
    )
    session.commit()
    return _row(xray, get_uploads(session, patient), size), patient, (width, height)


def get_image(
    session: Session, user: AppUser, display_id: str, xray_display_id: str
) -> tuple[bytes, str]:
    """The stored file, for the viewer. Never public: it is sent only after these checks."""
    xray = find_xray(session, user, display_id, xray_display_id)[0]
    return xray_storage.load(xray.image_path), CONTENT_TYPES[xray.image_format]


def _to_8_bits(image: Image.Image) -> Image.Image:
    """JPEG holds 8 bits a pixel. Many chest X-rays are 16-bit PNGs, which would turn white if
    their values were cut off, so they are scaled down instead."""
    if image.mode in ("I;16", "I;16B", "I"):
        return image.convert("I").point(lambda value: value * (1 / 256)).convert("L")
    return image.convert("L" if image.mode in ("L", "LA", "1") else "RGB")


def _make_thumbnail(data: bytes) -> bytes:
    with Image.open(io.BytesIO(data)) as image:
        image.thumbnail((THUMBNAIL_SIDE, THUMBNAIL_SIDE))
        preview = _to_8_bits(image)
    buffer = io.BytesIO()
    preview.save(buffer, "JPEG", quality=80)
    return buffer.getvalue()


def get_thumbnail(session: Session, user: AppUser, display_id: str, xray_display_id: str) -> bytes:
    """A small JPEG made from the stored image when asked (XR-01, PT-08). Nothing extra is
    stored (DECISIONS.md, F13). Recent ones are kept in memory, by file path: a stored file
    never changes, and the access checks above still run on every request."""
    xray = find_xray(session, user, display_id, xray_display_id)[0]
    with _thumbnails_lock:
        cached = _thumbnails.get(xray.image_path)
        if cached is not None:
            _thumbnails.move_to_end(xray.image_path)
            return cached
    preview = _make_thumbnail(xray_storage.load(xray.image_path))
    with _thumbnails_lock:
        _thumbnails[xray.image_path] = preview
        if len(_thumbnails) > THUMBNAILS_KEPT:
            _thumbnails.popitem(last=False)
    return preview
