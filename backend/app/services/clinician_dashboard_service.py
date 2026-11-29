"""Numbers and lists on a radiologist's dashboard (ClinicianDashboard, RD-01).

Each query covers only the patients this radiologist added (DECISIONS.md).
"""

import uuid
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.local_time import get_start_of_week
from app.models import ChestXRay, ClinicalRecord, Patient, ProcessingStatus


def get_recent_patients(session: Session, user_id: uuid.UUID, limit: int) -> Sequence[Patient]:
    return session.scalars(
        select(Patient)
        .where(Patient.created_by == user_id)
        .order_by(Patient.created_at.desc(), Patient.patient_id)
        .limit(limit)
    ).all()


def get_week_records(session: Session, user_id: uuid.UUID) -> tuple[int, datetime | None]:
    """How many clinical records were added this week, and when the last one was added."""
    return session.execute(
        select(func.count(), func.max(ClinicalRecord.recorded_at))
        .select_from(ClinicalRecord)
        .join(Patient, Patient.patient_id == ClinicalRecord.patient_id)
        .where(
            Patient.created_by == user_id,
            ClinicalRecord.recorded_at >= get_start_of_week(),
        )
    ).one()


def get_week_xrays(session: Session, user_id: uuid.UUID) -> tuple[int, int]:
    """How many chest X-rays were uploaded this week, and how many of them are validated."""
    validated = ChestXRay.processing_status == ProcessingStatus.VALIDATED
    return session.execute(
        select(func.count(), func.count().filter(validated))
        .select_from(ChestXRay)
        .join(Patient, Patient.patient_id == ChestXRay.patient_id)
        .where(Patient.created_by == user_id, ChestXRay.uploaded_at >= get_start_of_week())
    ).one()


def get_recent_xrays(
    session: Session, user_id: uuid.UUID, limit: int
) -> Sequence[tuple[ChestXRay, str]]:
    """Each chest X-ray, with the patient's name."""
    return session.execute(
        select(ChestXRay, Patient.patient_name)
        .join(Patient, Patient.patient_id == ChestXRay.patient_id)
        .where(Patient.created_by == user_id)
        .order_by(ChestXRay.uploaded_at.desc(), ChestXRay.xray_id)
        .limit(limit)
    ).all()
