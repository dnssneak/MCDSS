"""Radiologist accounts, as shown to the Head Radiologist (AD-09, AD-11, AD-14)."""

import uuid
from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel

from app.core.permissions import PERMISSION_NAMES, Action
from app.models import AccountStatus, Role
from app.schemas.activity import ActivityOut


class RadiologistOut(BaseModel):
    user_id: uuid.UUID
    full_name: str
    email: str
    account_status: AccountStatus
    patient_count: int
    last_active: datetime | None


class PermissionOut(BaseModel):
    action: Action
    name: str
    is_allowed: bool


class PermissionGroupOut(BaseModel):
    name: str
    permissions: list[PermissionOut]


class RadiologistDetailOut(BaseModel):
    user_id: uuid.UUID
    full_name: str
    email: str
    role: Role
    account_status: AccountStatus
    approved_at: datetime | None
    approved_by: str | None
    suspended_at: datetime | None
    suspended_by: str | None
    status_reason: str | None
    patient_count: int
    xray_count: int
    permission_groups: list[PermissionGroupOut]
    recent_activity: list[ActivityOut]


def _check_editable(action: Action) -> Action:
    if action not in PERMISSION_NAMES:
        raise ValueError("This permission cannot be changed.")
    return action


class PermissionsIn(BaseModel):
    """Every permission that is allowed. The others are turned off."""

    allowed: set[Annotated[Action, AfterValidator(_check_editable)]]
