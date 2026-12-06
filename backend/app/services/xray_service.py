"""Chest X-ray upload: uploadXRay(), uploadImage() and validateImage() in figure 5.4.6, up to
storage (UC-07, SFR-006). Only the radiologist who added the patient, or the Head Radiologist,
can upload (UC-05). A rejected file keeps nothing, and the user is asked to upload again."""

import logging
import uuid

from sqlalchemy import String, cast, func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.display_ids import format_xray_id, new_record_id
from app.models import AppUser, ChestXRay, Patient, ProcessingStatus
from app.services import xray_storage
from app.services.activity_service import ActivityType, record_activity
from app.services.patient_service import get_row
from app.services.xray_checks import CheckedImage, check_image

logger = logging.getLogger(__name__)

MAX_FILE_NAME = 255
CONTENT_TYPES = {"PNG": "image/png", "JPEG": "image/jpeg"}


def clean_file_name(file_name: str | None) -> str:
    """The name shown on XR-03 and kept in the log (D19). Folders and control characters are
    dropped, and "·" is replaced because it separates the parts of a log entry."""
    name = (file_name or "").replace("\\", "/").rpartition("/")[2]
    name = "".join(char for char in name if char.isprintable()).replace("·", "-").strip()
    return name[:MAX_FILE_NAME] or "chest-xray"


def _new_xray_id(session: Session) -> uuid.UUID:
    """Picks new digits if the XR- ID is already in use, as for patient IDs (DECISIONS.md)."""
    while True:
        xray_id = new_record_id()
        number = str(xray_id)[-5:]
        taken = select(func.count()).where(cast(ChestXRay.xray_id, String).endswith(number))
        if not session.scalar(taken):
            return xray_id


def describe_upload(xray: ChestXRay, patient: Patient, file_name: str) -> str:
    """As on AD-23, with the file name at the end: "XR-00311 · Ayesha Khan · scan.png"."""
    return f"{format_xray_id(xray.xray_id)} · {patient.patient_name} · {file_name}"


def upload_xray(
    session: Session, user: AppUser, display_id: str, file_name: str, data: bytes
) -> tuple[ChestXRay, Patient, CheckedImage]:
    """Checks who is asking, then the file (XR-05), then stores it and saves the row as
    VALIDATED (figure 5.6: Image Validation, then valid). Logged as "Uploaded chest X-ray"."""
    patient = get_row(session, user, display_id)[0]
    checked = check_image(file_name, data)
    xray = ChestXRay(
        patient_id=patient.patient_id,
        xray_id=_new_xray_id(session),
        image_path=xray_storage.new_path(patient.patient_id, checked.extension),
        image_format=checked.image_format,
        processing_status=ProcessingStatus.VALIDATED,
    )
    xray_storage.save(xray.image_path, data, CONTENT_TYPES[checked.image_format])
    try:
        session.add(xray)
        session.flush()  # fills in uploaded_at
        session.refresh(xray)
        record_activity(
            session,
            user.user_id,
            ActivityType.UPLOADED_CHEST_XRAY,
            describe_upload(xray, patient, file_name),
            patient.patient_id,
        )
        session.commit()
    except SQLAlchemyError:
        session.rollback()
        xray_storage.remove(xray.image_path)  # XR-10: nothing is kept
        raise
    return xray, patient, checked
