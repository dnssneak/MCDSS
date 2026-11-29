"""Permissions (SFR-018): AccessControl's methods in the class diagram."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AccessControl, AppUser, Permission


def check_permission(session: Session, user_id: uuid.UUID, action: str) -> bool:
    """A missing link means the permission is denied (DECISIONS.md)."""
    allowed = session.scalar(
        select(Permission.is_allowed)
        .join(AccessControl, AccessControl.permission_id == Permission.permission_id)
        .where(Permission.user_id == user_id, AccessControl.action == action)
    )
    return bool(allowed)


def assign_default_permissions(session: Session, user: AppUser) -> None:
    """Allows every permission for the user's role (assignPermission() in figure 5.4.3)."""
    permission_ids = session.scalars(
        select(AccessControl.permission_id).where(AccessControl.role == user.role)
    )
    session.add_all(
        Permission(user_id=user.user_id, permission_id=permission_id, is_allowed=True)
        for permission_id in permission_ids
    )
