"""ActivityLog: what users do with patient data (SFR-019, SFR-022). Never sign-ins or accounts."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ActivityLog(Base):
    __tablename__ = "activity_log"

    log_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    activity_type: Mapped[str] = mapped_column(String)
    activity_timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    details: Mapped[str] = mapped_column(Text)
    # ERD: AppUser RECORDS ActivityLog.
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"))
    # ERD: LOGGED FOR Patient (0..1). Entries must remain after a hard delete (DECISIONS.md, D5).
    patient_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("patient.patient_id", ondelete="SET NULL")
    )
