"""DiagnosisHistory, a weak entity of Patient: diagnoses only, never the activity log."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class DiagnosisHistory(Base):
    __tablename__ = "diagnosis_history"

    # Hard-deleting a patient also deletes their diagnoses (DECISIONS.md, D6).
    patient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("patient.patient_id", ondelete="CASCADE"), primary_key=True
    )
    history_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    examination_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    diagnosis_summary: Mapped[str] = mapped_column(Text)
    # ERD: AdminDashboard (0..1) MONITORS DiagnosisHistory (many).
    dashboard_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("admin_dashboard.dashboard_id")
    )
