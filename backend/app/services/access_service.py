"""Permission checks (SFR-018): AccessControl.checkPermission() in the class diagram."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AccessControl, Permission


def check_permission(session: Session, user_id: uuid.UUID, action: str) -> bool:
    """A missing link means the permission is denied (DECISIONS.md)."""
    allowed = session.scalar(
        select(Permission.is_allowed)
        .join(AccessControl, AccessControl.permission_id == Permission.permission_id)
        .where(Permission.user_id == user_id, AccessControl.action == action)
    )
    return bool(allowed)
