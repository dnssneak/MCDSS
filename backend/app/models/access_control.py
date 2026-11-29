"""AccessControl and its PERMISSIONS link to AppUser (SFR-018)."""

import uuid

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AccessControl(Base):
    __tablename__ = "access_control"
    __table_args__ = (UniqueConstraint("role", "resource", "action"),)

    permission_id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    role: Mapped[str] = mapped_column(String)
    resource: Mapped[str] = mapped_column(String)
    action: Mapped[str] = mapped_column(String)


class Permission(Base):
    __tablename__ = "permissions"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("app_user.user_id"), primary_key=True)
    permission_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("access_control.permission_id"), primary_key=True
    )
    # On the link, not on AccessControl, so it changes one user only (DECISIONS.md).
    is_allowed: Mapped[bool]
