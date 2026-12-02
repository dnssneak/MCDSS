"""Permissions (SFR-018): AccessControl's methods in the class diagram."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.permissions import OFF_BY_DEFAULT, PERMISSION_NAMES, Action
from app.models import AccessControl, AppUser, Permission, Role


def get_allowed_actions(session: Session, user_id: uuid.UUID) -> set[str]:
    """A missing link means the permission is denied (DECISIONS.md)."""
    return set(
        session.scalars(
            select(AccessControl.action)
            .join(Permission, Permission.permission_id == AccessControl.permission_id)
            .where(Permission.user_id == user_id, Permission.is_allowed)
        )
    )


def check_permission(session: Session, user_id: uuid.UUID, action: str) -> bool:
    return action in get_allowed_actions(session, user_id)


def assign_default_permissions(session: Session, user: AppUser) -> None:
    """Links every permission for the user's role (assignPermission() in figure 5.4.3). A
    radiologist's change and deletion requests start off (OFF_BY_DEFAULT)."""
    is_radiologist = user.role == Role.RADIOLOGIST
    permissions = session.execute(
        select(AccessControl.permission_id, AccessControl.action).where(
            AccessControl.role == user.role
        )
    )
    session.add_all(
        Permission(
            user_id=user.user_id,
            permission_id=permission_id,
            is_allowed=not (is_radiologist and action in OFF_BY_DEFAULT),
        )
        for permission_id, action in permissions
    )


def set_permissions(session: Session, user: AppUser, allowed: set[Action]) -> dict[Action, bool]:
    """Saves allow or deny for each AD-14 permission, and returns only those that changed.

    Does not commit, so the change is saved together with its log entry.
    """
    links = {
        link.permission_id: link
        for link in session.scalars(select(Permission).where(Permission.user_id == user.user_id))
    }
    changed = {}
    for permission in session.scalars(
        select(AccessControl).where(
            AccessControl.role == user.role, AccessControl.action.in_(PERMISSION_NAMES)
        )
    ):
        action = Action(permission.action)
        link = links.get(permission.permission_id)
        is_allowed = action in allowed
        if is_allowed == (link is not None and link.is_allowed):
            continue
        changed[action] = is_allowed
        if link:
            link.is_allowed = is_allowed
        else:
            session.add(
                Permission(
                    user_id=user.user_id,
                    permission_id=permission.permission_id,
                    is_allowed=is_allowed,
                )
            )
    return changed
