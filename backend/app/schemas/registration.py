"""Registration requests, as shown to the Head Radiologist (AD-03, AD-05, AD-07)."""

import uuid
from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StringConstraints

from app.models import AccountStatus, AppUser, Role
from app.services.status_reason import get_sent_at

Reason = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class RegistrationOut(BaseModel):
    user_id: uuid.UUID
    full_name: str
    email: str
    license_number: str
    role: Role
    account_status: AccountStatus
    sent_at: datetime | None
    approved_at: datetime | None
    rejection_reason: str | None

    @classmethod
    def from_user(cls, user: AppUser) -> "RegistrationOut":
        rejected = user.account_status == AccountStatus.REJECTED
        return cls(
            user_id=user.user_id,
            full_name=user.full_name,
            email=user.email,
            license_number=user.license_number,
            role=user.role,
            account_status=user.account_status,
            sent_at=get_sent_at(user),
            approved_at=user.approved_at,
            rejection_reason=user.status_reason if rejected else None,
        )


class RejectIn(BaseModel):
    reason: Reason
