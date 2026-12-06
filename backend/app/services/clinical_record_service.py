"""Clinical records: addClinicalData() and updateClinicalData() (figure 5.4.7 up to storage,
UC-06, SFR-005). Only the radiologist who added the patient, or the Head Radiologist, can open
or change them (UC-05). There is no delete: records go with their patient (DECISIONS.md)."""

import re
import uuid
from collections.abc import Sequence

from sqlalchemy import ColumnElement, String, cast, func, select
from sqlalchemy.orm import Session

from app.core.display_ids import RECORD_ID_FORMAT, format_record_id, new_record_id
from app.core.errors import AppError
from app.models import ActivityLog, AppUser, ClinicalRecord, Patient
from app.schemas.clinical_record import ClinicalRecordIn
from app.services.activity_service import ActivityType, record_activity, split_record
from app.services.patient_service import get_row

RecordRow = tuple[ClinicalRecord, str | None]


def _number_of(record_id: uuid.UUID | str) -> ColumnElement[bool]:
    """Matches a record by the 5 digits of its CR- ID."""
    return cast(ClinicalRecord.record_id, String).endswith(str(record_id)[-5:])


def _new_record_id(session: Session) -> uuid.UUID:
    """Picks new digits if the CR- ID is already in use, as for patient IDs (DECISIONS.md)."""
    while True:
        record_id = new_record_id()
        if not session.scalar(select(func.count()).where(_number_of(record_id))):
            return record_id


def _describe(record: ClinicalRecord, patient: Patient) -> str:
    """As on AD-23: "CR-00291 · Ayesha Khan"."""
    return f"{format_record_id(record.record_id)} · {patient.patient_name}"


def _get_added_by(session: Session, patient: Patient) -> dict[str, str]:
    """Who added each record. ClinicalRecord has no column for it, so it comes from the log
    (DECISIONS.md: "Who uploaded an X-ray or added a clinical record")."""
    entries = session.execute(
        select(ActivityLog.details, AppUser.full_name)
        .join(AppUser, AppUser.user_id == ActivityLog.user_id)
        .where(
            ActivityLog.patient_id == patient.patient_id,
            ActivityLog.activity_type == ActivityType.ADDED_CLINICAL_RECORD,
        )
    ).all()
    return {split_record(details)[0]: name for details, name in entries}


def list_records(session: Session, user: AppUser, display_id: str) -> Sequence[RecordRow]:
    """CL-01, newest first."""
    patient = get_row(session, user, display_id)[0]
    records = session.scalars(
        select(ClinicalRecord)
        .where(ClinicalRecord.patient_id == patient.patient_id)
        .order_by(ClinicalRecord.recorded_at.desc(), ClinicalRecord.record_id)
    ).all()
    added_by = _get_added_by(session, patient)
    return [(record, added_by.get(format_record_id(record.record_id))) for record in records]


def _find(
    session: Session, user: AppUser, display_id: str, record_display_id: str
) -> tuple[ClinicalRecord, Patient]:
    patient = get_row(session, user, display_id)[0]
    record = None
    if re.fullmatch(RECORD_ID_FORMAT, record_display_id):
        record = session.scalar(
            select(ClinicalRecord).where(
                ClinicalRecord.patient_id == patient.patient_id, _number_of(record_display_id)
            )
        )
    if record is None:
        raise AppError(404, "NOT_FOUND", "Clinical record not found.")
    return record, patient


def get_record(
    session: Session, user: AppUser, display_id: str, record_display_id: str
) -> RecordRow:
    """CL-06."""
    record, patient = _find(session, user, display_id, record_display_id)
    return record, _get_added_by(session, patient).get(record_display_id)


def create_record(
    session: Session, user: AppUser, display_id: str, details: ClinicalRecordIn
) -> RecordRow:
    """addClinicalData(): CL-03, then CL-05. Logged as "Clinical record added"."""
    patient = get_row(session, user, display_id)[0]
    record = ClinicalRecord(
        patient_id=patient.patient_id,
        record_id=_new_record_id(session),
        **details.to_columns(),
    )
    session.add(record)
    session.flush()  # fills in recorded_at
    session.refresh(record)
    record_activity(
        session,
        user.user_id,
        ActivityType.ADDED_CLINICAL_RECORD,
        _describe(record, patient),
        patient.patient_id,
    )
    session.commit()
    return record, user.full_name


def update_record(
    session: Session,
    user: AppUser,
    display_id: str,
    record_display_id: str,
    details: ClinicalRecordIn,
) -> RecordRow:
    """updateClinicalData() (D21): the same checks as adding. A change is logged as "Edited
    clinical record" (DECISIONS.md, 6 Dec 2026)."""
    record, patient = _find(session, user, display_id, record_display_id)
    columns = details.to_columns()
    if any(getattr(record, name) != value for name, value in columns.items()):
        for name, value in columns.items():
            setattr(record, name, value)
        record_activity(
            session,
            user.user_id,
            ActivityType.EDITED_CLINICAL_RECORD,
            _describe(record, patient),
            patient.patient_id,
        )
    session.commit()
    return record, _get_added_by(session, patient).get(record_display_id)
