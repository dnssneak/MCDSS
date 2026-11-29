"""ClinicalRecord, a weak entity of Patient (UC-06, SFR-005)."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ClinicalRecord(Base):
    __tablename__ = "clinical_record"

    # Hard-deleting a patient also deletes their records (DECISIONS.md, D6).
    patient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("patient.patient_id", ondelete="CASCADE"), primary_key=True
    )
    record_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    symptoms: Mapped[str | None] = mapped_column(Text)
    medical_history: Mapped[str | None] = mapped_column(Text)
    smoking_status: Mapped[str | None] = mapped_column(Text)
    vital_signs: Mapped[str | None] = mapped_column(Text)
    lab_results: Mapped[str | None] = mapped_column(Text)
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
