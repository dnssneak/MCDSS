"""Patient (UC-05). Only the SRDS fields are stored."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Patient(Base):
    __tablename__ = "patient"

    patient_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    patient_name: Mapped[str] = mapped_column(String)
    age: Mapped[int]
    gender: Mapped[str] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # ERD: Radiologist MANAGES Patient.
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"))
