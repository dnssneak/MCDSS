"""Collects everything shown on a radiologist's dashboard (RD-01, RD-02)."""

from sqlalchemy.orm import Session

from app.core.display_ids import format_patient_id, format_xray_id
from app.core.permissions import Action
from app.models import AppUser
from app.schemas.change_request import ChangeRequestOut
from app.schemas.dashboard import (
    ClinicalRecordsOut,
    ClinicianDashboardOut,
    PatientsOut,
    RecentPatientOut,
    RecentXRayOut,
    XRaysOut,
)
from app.services import change_request_service, clinician_dashboard_service
from app.services.access_service import get_allowed_actions
from app.services.activity_service import ActivityType, get_decision_maker
from app.services.radiologist_service import count_patients

# How many rows RD-01 shows.
RECENT_PATIENTS = 5
RECENT_REQUESTS = 2
RECENT_XRAYS = 3


def build_clinician_dashboard(session: Session, user: AppUser) -> ClinicianDashboardOut:
    allowed = get_allowed_actions(session, user.user_id)
    requests = change_request_service.get_recent_requests(
        session, user.user_id, RECENT_REQUESTS
    )
    return ClinicianDashboardOut(
        approved_at=user.approved_at,
        approved_by=get_decision_maker(session, user, ActivityType.APPROVED_REGISTRATION),
        patients=_build_patients(session, user) if Action.VIEW_PATIENTS in allowed else None,
        clinical_records=(
            _build_records(session, user) if Action.VIEW_CLINICAL_RECORDS in allowed else None
        ),
        xrays=_build_xrays(session, user) if Action.VIEW_CHEST_XRAYS in allowed else None,
        pending_requests=change_request_service.count_pending(session, user.user_id),
        recent_requests=[ChangeRequestOut.from_request(request) for request in requests],
    )


def _build_patients(session: Session, user: AppUser) -> PatientsOut:
    recent = clinician_dashboard_service.get_recent_patients(
        session, user.user_id, RECENT_PATIENTS
    )
    return PatientsOut(
        total=count_patients(session, user.user_id),
        recent=[
            RecentPatientOut(
                patient_id=patient.patient_id,
                display_id=format_patient_id(patient.patient_id, patient.created_at),
                patient_name=patient.patient_name,
                age=patient.age,
                gender=patient.gender,
                created_at=patient.created_at,
            )
            for patient in recent
        ],
    )


def _build_records(session: Session, user: AppUser) -> ClinicalRecordsOut:
    this_week, last_added_at = clinician_dashboard_service.get_week_records(
        session, user.user_id
    )
    return ClinicalRecordsOut(this_week=this_week, last_added_at=last_added_at)


def _build_xrays(session: Session, user: AppUser) -> XRaysOut:
    this_week, validated = clinician_dashboard_service.get_week_xrays(session, user.user_id)
    recent = clinician_dashboard_service.get_recent_xrays(session, user.user_id, RECENT_XRAYS)
    return XRaysOut(
        this_week=this_week,
        validated_this_week=validated,
        recent=[
            RecentXRayOut(
                xray_id=xray.xray_id,
                display_id=format_xray_id(xray.xray_id),
                patient_name=patient_name,
                uploaded_at=xray.uploaded_at,
                processing_status=xray.processing_status,
            )
            for xray, patient_name in recent
        ],
    )
