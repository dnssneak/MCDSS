"""Dashboard content for each role (RD-01, RD-02, AD-01, AD-02, SFR-020)."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models import ProcessingStatus
from app.schemas.change_request import ChangeRequestOut
from app.schemas.radiologist import RadiologistOut
from app.schemas.registration import RegistrationOut
from app.services.activity_service import ActivityType


class RecentPatientOut(BaseModel):
    patient_id: uuid.UUID
    display_id: str
    patient_name: str
    age: int
    gender: str
    created_at: datetime


class PatientsOut(BaseModel):
    total: int
    recent: list[RecentPatientOut]


class ClinicalRecordsOut(BaseModel):
    this_week: int
    last_added_at: datetime | None


class RecentXRayOut(BaseModel):
    xray_id: uuid.UUID
    display_id: str
    patient_name: str
    uploaded_at: datetime
    processing_status: ProcessingStatus


class XRaysOut(BaseModel):
    this_week: int
    validated_this_week: int
    recent: list[RecentXRayOut]


class ClinicianDashboardOut(BaseModel):
    """Patients, records and X-rays are left out if the radiologist cannot view them."""

    approved_at: datetime | None
    approved_by: str | None
    patients: PatientsOut | None
    clinical_records: ClinicalRecordsOut | None
    xrays: XRaysOut | None
    pending_requests: int
    recent_requests: list[ChangeRequestOut]


class PendingRequestOut(BaseModel):
    request: ChangeRequestOut
    requested_by: str


class AdditionOut(BaseModel):
    log_id: uuid.UUID
    time: datetime
    full_name: str
    action: ActivityType
    display_id: str
    patient_name: str


class DashboardRadiologistOut(RadiologistOut):
    suspended_at: datetime | None


class AdminDashboardOut(BaseModel):
    pending_registrations: int
    pending_requests: int
    active_radiologists: int
    suspended_radiologists: int
    patients_this_week: int
    xrays_this_week: int
    registrations: list[RegistrationOut]
    requests: list[PendingRequestOut]
    additions: list[AdditionOut]
    radiologists: list[DashboardRadiologistOut]


class DashboardOut(BaseModel):
    """Only the part for the signed-in user's role is filled in."""

    clinician: ClinicianDashboardOut | None = None
    admin: AdminDashboardOut | None = None
