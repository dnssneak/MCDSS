"""Clinical records (UC-06, SFR-005): the CL-03 form, its checks and messages (CL-04), and what
the list and panel show (CL-01, CL-06). Fields, ranges and storage: D9 and D10 in DECISIONS.md."""

import json
import re
import uuid
from datetime import datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel, ValidationInfo, field_validator

from app.core.display_ids import format_record_id
from app.models import ClinicalRecord
from app.schemas.fields import check_words

MAX_TEXT = 2000


class SmokingStatus(StrEnum):
    NEVER = "Never smoked"
    FORMER = "Former smoker"
    CURRENT = "Current smoker"
    UNKNOWN = "Unknown"


# Lowest, highest, decimal places allowed, and the message (D10).
NUMBERS = {
    "temperature": (30, 45, 1, "Enter a temperature between 30.0 and 45.0 °C."),
    "heart_rate": (20, 250, 0, "Enter a heart rate between 20 and 250 bpm."),
    "respiratory_rate": (4, 60, 0, "Enter a respiratory rate between 4 and 60 /min."),
    "spo2": (50, 100, 0, "SpO₂ must be between 50 and 100 %."),
    "wbc": (0.1, 100, 1, "Enter a WBC between 0.1 and 100.0 ×10⁹/L."),
    "crp": (0, 500, 1, "Enter a CRP between 0 and 500 mg/L."),
}
BLOOD_PRESSURE = re.compile(r"([0-9]{2,3})\s*/\s*([0-9]{2,3})")


def _as_text(value: Any) -> str:
    if isinstance(value, bool) or value is None:
        return ""
    return str(value).strip()


def _to_number(value: Any, name: str) -> float | int:
    low, high, decimals, message = NUMBERS[name]
    text = _as_text(value)
    pattern = rf"[0-9]+(\.[0-9]{{1,{decimals}}})?" if decimals else r"[0-9]+"
    if not re.fullmatch(pattern, text) or not low <= float(text) <= high:
        raise ValueError(message)
    return float(text) if decimals else int(text)


def _to_text(value: Any, missing: str | None = None) -> str | None:
    text = _as_text(value)
    if not text:
        if missing:
            raise ValueError(missing)
        return None
    if len(text) > MAX_TEXT:
        raise ValueError(f"Use up to {MAX_TEXT} characters.")
    return check_words(text)


class ClinicalRecordIn(BaseModel):
    symptoms: str
    temperature: float
    heart_rate: int
    blood_pressure: str
    respiratory_rate: int
    spo2: int
    smoking_status: SmokingStatus
    wbc: float | None = None
    crp: float | None = None
    other_results: str | None = None
    medical_history: str | None = None

    @field_validator("symptoms", mode="before")
    @classmethod
    def _check_symptoms(cls, value: Any) -> str | None:
        return _to_text(value, "Enter the presenting symptoms.")

    @field_validator("other_results", "medical_history", mode="before")
    @classmethod
    def _check_text(cls, value: Any) -> str | None:
        return _to_text(value)

    @field_validator("temperature", "heart_rate", "respiratory_rate", "spo2", mode="before")
    @classmethod
    def _check_vital(cls, value: Any, info: ValidationInfo) -> float | int:
        return _to_number(value, info.field_name)

    @field_validator("wbc", "crp", mode="before")
    @classmethod
    def _check_lab(cls, value: Any, info: ValidationInfo) -> float | int | None:
        return _to_number(value, info.field_name) if _as_text(value) else None

    @field_validator("blood_pressure", mode="before")
    @classmethod
    def _check_blood_pressure(cls, value: Any) -> str:
        match = BLOOD_PRESSURE.fullmatch(_as_text(value))
        if not match:
            raise ValueError("Write blood pressure as systolic/diastolic, for example 118/76.")
        systolic, diastolic = int(match[1]), int(match[2])
        if not (50 <= systolic <= 260 and 20 <= diastolic <= 160 and systolic > diastolic):
            raise ValueError(
                "Systolic must be 50 to 260 and diastolic 20 to 160 mmHg, with systolic higher."
            )
        return f"{systolic}/{diastolic}"

    @field_validator("smoking_status", mode="before")
    @classmethod
    def _check_smoking(cls, value: Any) -> str:
        if value not in set(SmokingStatus):
            raise ValueError("Choose a smoking status.")
        return value

    def to_columns(self) -> dict[str, str | None]:
        """The ERD's five columns (D9). Vital signs and labs are JSON text."""
        labs = {"wbc": self.wbc, "crp": self.crp, "other": self.other_results}
        return {
            "symptoms": self.symptoms,
            "medical_history": self.medical_history,
            "smoking_status": self.smoking_status,
            "vital_signs": json.dumps(
                {
                    "temperature": self.temperature,
                    "heart_rate": self.heart_rate,
                    "blood_pressure": self.blood_pressure,
                    "respiratory_rate": self.respiratory_rate,
                    "spo2": self.spo2,
                }
            ),
            "lab_results": json.dumps(labs) if any(v is not None for v in labs.values()) else None,
        }


class ClinicalRecordOut(BaseModel):
    record_id: uuid.UUID
    display_id: str
    recorded_at: datetime
    added_by: str | None  # from the "Clinical record added" log entry
    symptoms: str | None
    temperature: float | None
    heart_rate: int | None
    blood_pressure: str | None
    respiratory_rate: int | None
    spo2: int | None
    smoking_status: str | None
    wbc: float | None
    crp: float | None
    other_results: str | None
    medical_history: str | None

    @classmethod
    def from_record(cls, record: ClinicalRecord, added_by: str | None) -> "ClinicalRecordOut":
        vitals = json.loads(record.vital_signs) if record.vital_signs else {}
        labs = json.loads(record.lab_results) if record.lab_results else {}
        return cls(
            record_id=record.record_id,
            display_id=format_record_id(record.record_id),
            recorded_at=record.recorded_at,
            added_by=added_by,
            symptoms=record.symptoms,
            temperature=vitals.get("temperature"),
            heart_rate=vitals.get("heart_rate"),
            blood_pressure=vitals.get("blood_pressure"),
            respiratory_rate=vitals.get("respiratory_rate"),
            spo2=vitals.get("spo2"),
            smoking_status=record.smoking_status,
            wbc=labs.get("wbc"),
            crp=labs.get("crp"),
            other_results=labs.get("other"),
            medical_history=record.medical_history,
        )
