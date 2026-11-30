"""User details sent and returned by the API. They never include the password hash."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.models import AccountStatus, AppUser, Role
from app.schemas.fields import Phone, RequiredText


class UserOut(BaseModel):
    user_id: uuid.UUID
    full_name: str
    email: str
    role: Role
    permissions: list[str]  # only the ones that are allowed

    @classmethod
    def from_user(cls, user: AppUser, permissions: set[str]) -> "UserOut":
        return cls(
            user_id=user.user_id,
            full_name=user.full_name,
            email=user.email,
            role=user.role,
            permissions=sorted(permissions),
        )


class ProfileOut(UserOut):
    """The user's own account (AC-01)."""

    phone: str | None
    account_status: AccountStatus
    approved_at: datetime | None
    last_active: datetime | None


class ProfileIn(BaseModel):
    """All that users can change. Their email, role and status cannot be changed here."""

    full_name: RequiredText
    phone: Phone
