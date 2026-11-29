"""ClinicianDashboard and AdminDashboard. Each user has at most one of each (ERD: ACCESSES)."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ClinicianDashboard(Base):
    __tablename__ = "clinician_dashboard"

    dashboard_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    last_accessed: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"), unique=True)


class AdminDashboard(Base):
    __tablename__ = "admin_dashboard"

    dashboard_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    pending_registrations: Mapped[int]
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"), unique=True)
