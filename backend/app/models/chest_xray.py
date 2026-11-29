"""ChestXRay, a weak entity of Patient (UC-07, SFR-006)."""

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ProcessingStatus(StrEnum):
    VALIDATED = "VALIDATED"


class ChestXRay(Base):
    __tablename__ = "chest_xray"

    # Hard-deleting a patient also deletes their X-rays (DECISIONS.md, D6).
    patient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("patient.patient_id", ondelete="CASCADE"), primary_key=True
    )
    xray_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    image_path: Mapped[str] = mapped_column(String)
    image_format: Mapped[str] = mapped_column(String)
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    processing_status: Mapped[str] = mapped_column(String)
