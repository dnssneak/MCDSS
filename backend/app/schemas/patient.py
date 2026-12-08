"""Patients (UC-05, SFR-004): the add and edit forms (PT-04, PT-17), the list (PT-01) and the
patient page (PT-08, PT-15). Only the SRDS fields are stored (DECISIONS.md)."""

import uuid
from datetime import datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel, field_validator

from app.schemas.fields import check_person_name
from app.services.activity_service import ActivityType


class Gender(StrEnum):
    FEMALE = "Female"
    MALE = "Male"
    OTHER = "Other"


MAX_AGE = 120
MAX_NAME_LENGTH = 100


class PatientIn(BaseModel):
    """The messages are the ones on PT-05."""

    patient_name: str
    age: int
    gender: Gender

    @field_validator("patient_name", mode="before")
    @classmethod
    def _check_name(cls, value: Any) -> str:
        name = " ".join(value.split()) if isinstance(value, str) else ""
        if not name:
            raise ValueError("Enter the patient's name.")
        if len(name) > MAX_NAME_LENGTH:
            raise ValueError(f"Use up to {MAX_NAME_LENGTH} characters.")
        return check_person_name(name)

    @field_validator("age", mode="before")
    @classmethod
    def _check_age(cls, value: Any) -> int:
        if isinstance(value, str) and value.strip().isdigit():
            value = int(value)
        if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= MAX_AGE:
            raise ValueError(f"Age must be between 0 and {MAX_AGE} years.")
        return value

    @field_validator("gender", mode="before")
    @classmethod
    def _check_gender(cls, value: Any) -> str:
        if value not in set(Gender):
            raise ValueError("Choose a gender.")
        return value


class NewPatientIn(PatientIn):
    # "Save anyway" on PT-06 adds the patient even if one with the same details exists.
    allow_duplicate: bool = False


class PatientOut(BaseModel):
    patient_id: uuid.UUID
    display_id: str
    patient_name: str
    age: int
    gender: Gender
    created_at: datetime
    added_by: str


class PatientRowOut(PatientOut):
    record_count: int
    xray_count: int


class PatientPageOut(BaseModel):
    patients: list[PatientRowOut]
    total: int  # matching the search and filter
    overall: int  # every patient the user can see, for "N in total"
    page: int
    page_size: int


class HistoryEventOut(BaseModel):
    log_id: uuid.UUID
    action: ActivityType
    time: datetime
    full_name: str
    record: str  # the ID of the patient, record or X-ray
