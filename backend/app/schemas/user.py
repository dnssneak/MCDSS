"""User details returned by the API. They never include the password hash."""

import uuid

from pydantic import BaseModel, ConfigDict

from app.models import AccountStatus, Role


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    full_name: str
    email: str
    role: Role


class RegistrationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    full_name: str
    email: str
    license_number: str
    account_status: AccountStatus
