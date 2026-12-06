"""Adds the demo data for the evaluation (DECISIONS.md, F17): three radiologists (one active,
one suspended, one waiting for approval), their patients and clinical records, and change
requests in each state. Everything goes through the same services as the app, so the activity
log and dashboards show it too. Chest X-rays are uploaded through the app afterwards
(docs/DEMO.md). Needs the Head Radiologist (seed_head_radiologist) and DEMO_PASSWORD in .env.
Does nothing if the demo accounts already exist.

Run from backend/: python -m app.scripts.seed_demo
"""

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import ENV_FILE
from app.core.display_ids import format_patient_id
from app.core.permissions import PERMISSION_NAMES
from app.db.session import get_engine
from app.models import AppUser, ChangeRequest, RequestStatus, Role
from app.schemas.auth import RegisterIn
from app.schemas.clinical_record import ClinicalRecordIn
from app.schemas.patient import PatientIn
from app.schemas.patient_request import UpdateRequestIn
from app.scripts import demo_data as demo
from app.services import (
    account_service,
    change_request_review_service,
    change_request_send_service,
    clinical_record_service,
    patient_service,
    radiologist_service,
    registration_service,
)


class DemoSettings(BaseSettings):
    """The password of every demo radiologist. Kept in .env, never in the repository."""

    model_config = SettingsConfigDict(env_file=ENV_FILE, env_prefix="DEMO_", extra="ignore")

    password: SecretStr = Field(min_length=10)


def _register(session: Session, account: dict, password: str) -> AppUser:
    details = RegisterIn(
        full_name=account["full_name"],
        email=account["email"],
        license_number=account["license"],
        password=password,
    )
    account_service.register(session, details)
    return session.scalar(select(AppUser).where(AppUser.email == details.email))


def _add_patients(session: Session, user: AppUser, patients: list) -> dict[str, dict]:
    """Returns each patient's details and display ID by name."""
    added = {}
    for name, age, gender in patients:
        details = PatientIn(patient_name=name, age=age, gender=gender)
        patient = patient_service.create_patient(session, user, details, allow_duplicate=True)
        display_id = format_patient_id(patient.patient_id, patient.created_at)
        added[name] = {"display_id": display_id, **details.model_dump()}
        for record in demo.RECORDS.get(name, []):
            clinical_record_service.create_record(
                session, user, display_id, ClinicalRecordIn(**record)
            )
    return added


def _waiting_request(session: Session, user: AppUser) -> ChangeRequest:
    return session.scalar(
        select(ChangeRequest)
        .where(
            ChangeRequest.requested_by == user.user_id,
            ChangeRequest.status == RequestStatus.PENDING,
        )
        .order_by(ChangeRequest.requested_at.desc())
        .limit(1)
    )


def _request_update(session: Session, user: AppUser, patient: dict, change: dict, reason: str):
    details = {key: patient[key] for key in ("patient_name", "age", "gender")} | change
    change_request_send_service.request_update(
        session, user, patient["display_id"], UpdateRequestIn(**details, reason=reason)
    )


def _add_requests(session: Session, head: AppUser, user: AppUser, patients: dict) -> None:
    # Oldest first: the dashboard card shows the two newest, the waiting and the rejected one.
    name, reason = demo.DELETION_APPROVED
    change_request_send_service.request_deletion(
        session, user, patients[name]["display_id"], reason
    )
    change_request_review_service.approve(
        session, head, _waiting_request(session, user).request_id
    )

    name, change, reason, note = demo.UPDATE_REJECTED
    _request_update(session, user, patients[name], change, reason)
    change_request_review_service.reject(
        session, head, _waiting_request(session, user).request_id, note
    )

    name, change, reason = demo.UPDATE_WAITING
    _request_update(session, user, patients[name], change, reason)


def seed_demo(session: Session, password: str) -> str:
    head = session.scalar(select(AppUser).where(AppUser.role == Role.HEAD_RADIOLOGIST))
    if head is None:
        return "Add the Head Radiologist first: python -m app.scripts.seed_head_radiologist"
    emails = [account["email"] for account in (demo.ACTIVE, demo.SUSPENDED, demo.PENDING)]
    if session.scalar(select(AppUser.user_id).where(AppUser.email.in_(emails))):
        return "The demo data has already been added."

    active = _register(session, demo.ACTIVE, password)
    suspended = _register(session, demo.SUSPENDED, password)
    _register(session, demo.PENDING, password)  # stays pending, for UC-04 in the demo

    for user in (active, suspended):
        registration_service.approve(session, head, user.user_id)
    # Change and deletion requests start off; the Head turns them on for the active radiologist.
    radiologist_service.update_permissions(session, head, active.user_id, set(PERMISSION_NAMES))

    patients = _add_patients(session, active, demo.ACTIVE_PATIENTS)
    _add_requests(session, head, active, patients)
    _add_patients(session, suspended, demo.SUSPENDED_PATIENTS)
    radiologist_service.suspend(session, head, suspended.user_id, demo.SUSPENSION_REASON)
    return "Demo data added."


def main() -> None:
    password = DemoSettings().password.get_secret_value()
    with Session(get_engine()) as session:
        print(seed_demo(session, password))


if __name__ == "__main__":
    main()
