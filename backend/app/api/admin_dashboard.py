"""Collects everything shown on the Head Radiologist's dashboard (AD-01, AD-02)."""

from sqlalchemy.orm import Session

from app.models import AccountStatus, AppUser
from app.schemas.change_request import ChangeRequestOut
from app.schemas.dashboard import (
    AdditionOut,
    AdminDashboardOut,
    DashboardRadiologistOut,
    PendingRequestOut,
)
from app.schemas.registration import RegistrationOut
from app.services import admin_dashboard_service, change_request_service
from app.services.activity_service import split_record
from app.services.radiologist_service import list_by_patients
from app.services.registration_service import list_registrations
from app.services.status_reason import get_suspension

# How many rows AD-01 shows.
QUEUE_ITEMS = 5
RECENT_ADDITIONS = 5
RADIOLOGISTS = 4


def build_admin_dashboard(session: Session, head: AppUser) -> AdminDashboardOut:
    counts = admin_dashboard_service.get_counts(session, head.user_id)
    # Registrations come first, and change requests fill the remaining rows.
    registrations = list_registrations(session, AccountStatus.PENDING, QUEUE_ITEMS)
    requests = change_request_service.get_pending_requests(
        session, QUEUE_ITEMS - len(registrations)
    )
    return AdminDashboardOut(
        **counts._mapping,
        registrations=[RegistrationOut.from_user(user) for user in registrations],
        requests=[
            PendingRequestOut(
                request=ChangeRequestOut.from_request(request), requested_by=full_name
            )
            for request, full_name in requests
        ],
        additions=_build_additions(session),
        radiologists=_build_radiologists(session),
    )


def _build_additions(session: Session) -> list[AdditionOut]:
    additions = []
    for entry, full_name in admin_dashboard_service.get_recent_additions(
        session, RECENT_ADDITIONS
    ):
        display_id, patient_name = split_record(entry.details)
        additions.append(
            AdditionOut(
                log_id=entry.log_id,
                time=entry.activity_timestamp,
                full_name=full_name,
                action=entry.activity_type,
                display_id=display_id,
                patient_name=patient_name,
            )
        )
    return additions


def _build_radiologists(session: Session) -> list[DashboardRadiologistOut]:
    return [
        DashboardRadiologistOut(
            user_id=user.user_id,
            full_name=user.full_name,
            email=user.email,
            account_status=user.account_status,
            patient_count=patient_count,
            last_active=dashboard.last_accessed if dashboard else None,
            suspended_at=(
                get_suspension(user)[0]
                if user.account_status == AccountStatus.SUSPENDED
                else None
            ),
        )
        for user, patient_count, dashboard in list_by_patients(session, RADIOLOGISTS)
    ]
