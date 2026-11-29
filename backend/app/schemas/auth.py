"""Requests and responses for signing in, registration and passwords."""

import re
from typing import Annotated

from pydantic import AfterValidator, BaseModel, StringConstraints

from app.core.security import check_password_rules
from app.schemas.user import UserOut


def _check_email(email: str) -> str:
    if not re.fullmatch(r"[^@\s]+@[^@\s.]+(\.[^@\s.]+)+", email):
        raise ValueError("Enter a full email address, for example name@hospital.pk.")
    return email


# Emails are stored in lower case, so the same address cannot be registered twice.
Email = Annotated[
    str,
    StringConstraints(strip_whitespace=True, to_lower=True, max_length=254),
    AfterValidator(_check_email),
]
RequiredText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]
Password = Annotated[str, StringConstraints(min_length=1, max_length=256)]
NewPassword = Annotated[
    str, StringConstraints(max_length=256), AfterValidator(check_password_rules)
]


class LoginIn(BaseModel):
    email: Email
    password: Password


class SessionOut(BaseModel):
    access_token: str
    user: UserOut


class RegisterIn(BaseModel):
    full_name: RequiredText
    email: Email
    license_number: RequiredText
    password: NewPassword


class ForgotPasswordIn(BaseModel):
    email: Email


class ResetTokenIn(BaseModel):
    token: str


class ResetAccountOut(BaseModel):
    email: str


class ResetPasswordIn(ResetTokenIn):
    new_password: NewPassword


class ChangePasswordIn(BaseModel):
    current_password: Password
    new_password: NewPassword
