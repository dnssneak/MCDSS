"""Requests and responses for signing in, registration and passwords."""

import re
from typing import Annotated

from pydantic import AfterValidator, BaseModel, StringConstraints

from app.core.security import check_password_rules
from app.schemas.fields import LicenseNumber, PersonName
from app.schemas.user import UserOut


# Letters, digits and . _ % + - before the @, no dot at either end or twice in a row, then a domain
# with an ending of 2 or more letters (DECISIONS.md, 9 Dec 2026). Must match getEmailError() in
# frontend/src/lib/validators.js.
EMAIL_FORMAT = re.compile(
    r"(?!\.)(?!.*\.\.)[A-Za-z0-9._%+-]+(?<!\.)@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+"
    r"[A-Za-z]{2,}"
)


def _check_email(email: str) -> str:
    if not EMAIL_FORMAT.fullmatch(email):
        raise ValueError("Enter a full email address, for example name@hospital.pk.")
    return email


# Emails are stored in lower case, so the same address cannot be registered twice.
Email = Annotated[
    str,
    StringConstraints(strip_whitespace=True, to_lower=True, max_length=254),
    AfterValidator(_check_email),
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
    # True only in the reply to a radiologist's first sign-in (RD-02 approval banner).
    show_approval_notice: bool = False


class RegisterIn(BaseModel):
    full_name: PersonName
    email: Email
    license_number: LicenseNumber
    password: NewPassword


class RegisterWithCodeIn(RegisterIn):
    """The same details again, with the code Supabase emailed (DECISIONS.md)."""

    code: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^\d{6}$")]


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
