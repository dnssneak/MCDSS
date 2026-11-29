"""User details returned by the API. They never include the password hash."""

import uuid

from pydantic import BaseModel

from app.models import AppUser, Role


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
