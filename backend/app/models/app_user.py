"""AppUser, Radiologist and HeadRadiologist (ERD "is a" hierarchy), kept in one table."""

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, Index, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Role(StrEnum):
    RADIOLOGIST = "RADIOLOGIST"
    HEAD_RADIOLOGIST = "HEAD_RADIOLOGIST"


class AccountStatus(StrEnum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    SUSPENDED = "SUSPENDED"


class AppUser(Base):
    __tablename__ = "app_user"
    # There is only one Head Radiologist (DECISIONS.md, 2 Dec 2026). The database refuses a second.
    __table_args__ = (
        Index(
            "uq_app_user_one_head",
            "role",
            unique=True,
            postgresql_where=text("role = 'HEAD_RADIOLOGIST'"),
        ),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    full_name: Mapped[str] = mapped_column(String)
    email: Mapped[str] = mapped_column(String, unique=True)
    phone: Mapped[str | None] = mapped_column(String)
    password_hash: Mapped[str] = mapped_column(String)
    account_status: Mapped[str] = mapped_column(String)
    role: Mapped[str] = mapped_column(String)

    # Radiologist attributes. Every user has them, because a HeadRadiologist is a Radiologist.
    # Unique, like the email (DECISIONS.md, 2 Dec 2026; migration 0016).
    license_number: Mapped[str] = mapped_column(String, unique=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status_reason: Mapped[str | None] = mapped_column(Text)
