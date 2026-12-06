"""Adds, opens, edits and deletes patients (UC-05, SFR-004, figure 5.4.5)."""

import re
import uuid
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.display_ids import PATIENT_ID_FORMAT, format_patient_id, new_record_id
from app.core.errors import AppError
from app.core.local_time import LOCAL_TIME
from app.models import ActivityLog, AppUser, ChestXRay, Patient, Role
from app.schemas.patient import PatientIn
from app.services import xray_storage
from app.services.activity_service import ActivityType, record_activity, record_view
from app.services.patient_query_service import (
    Row,
    find_duplicate,
    find_row,
    is_display_id_taken,
)

# Shown on the History tab (PT-15). Views are logged, but are not part of the patient's history.
HISTORY = (
    ActivityType.ADDED_PATIENT,
    ActivityType.EDITED_PATIENT,
    ActivityType.ADDED_CLINICAL_RECORD,
    ActivityType.EDITED_CLINICAL_RECORD,
    ActivityType.UPLOADED_CHEST_XRAY,
    ActivityType.APPROVED_CHANGE_REQUEST,
)

# How each field is named in an "Edited patient" entry.
FIELD_NAMES = {"patient_name": "name", "age": "age", "gender": "gender"}


def describe(patient: Patient) -> str:
    """How patient work appears in the activity log: "PT-2026-00148 · Ayesha Khan" (AD-23)."""
    return f"{format_patient_id(patient.patient_id, patient.created_at)} · {patient.patient_name}"


def _new_patient_id(session: Session) -> uuid.UUID:
    """Picks new digits if the patient ID is already in use (DECISIONS.md, display IDs)."""
    year = datetime.now(LOCAL_TIME).year
    while True:
        patient_id = new_record_id()
        if not is_display_id_taken(session, f"PT-{year}-{str(patient_id)[-5:]}"):
            return patient_id


def create_patient(
    session: Session, user: AppUser, details: PatientIn, allow_duplicate: bool
) -> Patient:
    """createPatient() then createProfile() (figure 5.4.5). A possible duplicate is refused
    unless the user chose "Save anyway" (PT-06)."""
    if not allow_duplicate:
        duplicate = find_duplicate(
            session, user, details.patient_name, details.age, details.gender
        )
        if duplicate:
            patient, added_by, _, _ = duplicate
            raise AppError(
                409,
                "POSSIBLE_DUPLICATE",
                "A patient with these details already exists.",
                duplicate={
                    "display_id": format_patient_id(patient.patient_id, patient.created_at),
                    "patient_name": patient.patient_name,
                    "age": patient.age,
                    "gender": patient.gender,
                    "created_at": patient.created_at.isoformat(),
                    "added_by": added_by,
                },
            )
    patient = Patient(
        patient_id=_new_patient_id(session),
        patient_name=details.patient_name,
        age=details.age,
        gender=details.gender,
        created_by=user.user_id,
    )
    session.add(patient)
    session.flush()  # fills in created_at, which the patient ID needs
    session.refresh(patient)
    record_activity(
        session, user.user_id, ActivityType.ADDED_PATIENT, describe(patient), patient.patient_id
    )
    session.commit()
    return patient


def get_row(session: Session, user: AppUser, display_id: str) -> Row:
    """404 for an unknown ID (PT-09), and 403 for another radiologist's patient (UC-05)."""
    row = find_row(session, display_id) if re.fullmatch(PATIENT_ID_FORMAT, display_id) else None
    if row is None:
        raise AppError(404, "NOT_FOUND", "Patient not found.")
    patient = row[0]
    if user.role != Role.HEAD_RADIOLOGIST and patient.created_by != user.user_id:
        raise AppError(
            403, "NOT_YOUR_PATIENT", "This patient was added by another radiologist."
        )
    return row


def view_patient(session: Session, user: AppUser, display_id: str, logged: bool) -> Row:
    """viewPatient() (figure 5.4.5). Opening the patient's page is logged (DECISIONS.md), once
    per opening."""
    row = get_row(session, user, display_id)
    if logged:
        patient = row[0]
        record_view(
            session,
            user.user_id,
            ActivityType.VIEWED_PATIENT,
            describe(patient),
            patient.patient_id,
        )
        session.commit()
    return row


def update_patient(session: Session, head: AppUser, display_id: str, details: PatientIn) -> None:
    """The Head Radiologist edits directly (PT-17). Logged with what changed, for example
    "PT-2026-00148 · Ayesha Khan · age 46 to 51" (DECISIONS.md, 6 Dec 2026)."""
    patient = get_row(session, head, display_id)[0]
    before = describe(patient)
    changes = []
    for field, name in FIELD_NAMES.items():
        old, new = getattr(patient, field), getattr(details, field)
        if old != new:
            changes.append(f"{name} {old} to {new}")
            setattr(patient, field, new)
    if changes:
        record_activity(
            session,
            head.user_id,
            ActivityType.EDITED_PATIENT,
            f"{before} · {'; '.join(changes)}",
            patient.patient_id,
        )
    session.commit()


def delete_patient(session: Session, head: AppUser, display_id: str) -> None:
    """Hard delete (PT-18). The database also deletes the patient's clinical records, chest
    X-rays and diagnoses. Activity log entries and change requests are kept (D5, D6), so the
    "Deleted patient" entry remains with an empty patient link (DECISIONS.md, 6 Dec 2026)."""
    patient = get_row(session, head, display_id)[0]
    record_activity(
        session, head.user_id, ActivityType.DELETED_PATIENT, describe(patient), patient.patient_id
    )
    paths = get_image_paths(session, patient)
    session.flush()  # saves the entry before the patient is removed
    session.delete(patient)
    session.commit()
    xray_storage.remove(*paths)


def get_image_paths(session: Session, patient: Patient) -> list[str]:
    """The patient's stored X-ray files. The database deletes their rows with the patient, and
    the files are removed after that commit, so a failed delete never loses an image."""
    query = select(ChestXRay.image_path).where(ChestXRay.patient_id == patient.patient_id)
    return list(session.scalars(query))


def get_history(
    session: Session, user: AppUser, display_id: str
) -> Sequence[tuple[ActivityLog, str]]:
    """The patient's history, newest first, with who did each thing (DECISIONS.md, PT-15)."""
    patient = get_row(session, user, display_id)[0]
    return session.execute(
        select(ActivityLog, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ActivityLog.user_id)
        .where(
            ActivityLog.patient_id == patient.patient_id,
            ActivityLog.activity_type.in_(HISTORY),
        )
        .order_by(ActivityLog.activity_timestamp.desc(), ActivityLog.log_id)
    ).all()
