"""ChangeRequest: an update or deletion that needs the Head Radiologist's approval (fig 5.4.5)."""

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class RequestType(StrEnum):
    UPDATE_PATIENT = "UPDATE_PATIENT"
    DELETE_PATIENT = "DELETE_PATIENT"
    DELETE_CHEST_XRAY = "DELETE_CHEST_XRAY"


class RequestStatus(StrEnum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class ChangeRequest(Base):
    __tablename__ = "change_request"

    request_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    request_type: Mapped[str] = mapped_column(String)
    # JSON text: ChangeRequestDetails in schemas/change_request.py.
    details: Mapped[str] = mapped_column(Text)
    reason: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String)
    requested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    review_note: Mapped[str | None] = mapped_column(Text)
    # ERD: Radiologist SUBMITS ChangeRequest.
    requested_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"))
    # ERD: CONCERNS Patient (0..1). The request remains after an approved deletion.
    patient_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("patient.patient_id", ondelete="SET NULL")
    )
