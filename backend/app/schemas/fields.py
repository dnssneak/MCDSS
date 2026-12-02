"""Text fields shared by several forms."""

import re
from typing import Annotated

from pydantic import AfterValidator, StringConstraints

RequiredText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]


LOCAL_MOBILE = re.compile(r"03[0-9]{9}")  # 03XXXXXXXXX
INTERNATIONAL_MOBILE = re.compile(r"\+?923[0-9]{9}")  # 923XXXXXXXXX, with or without "+"


def normalise_phone(phone: str) -> str:
    """Pakistani mobile numbers only, saved as +923XXXXXXXXX (DECISIONS.md, 2 Dec 2026).
    Must match getPhoneError() in frontend/src/lib/validators.js."""
    if not phone:
        return phone
    if LOCAL_MOBILE.fullmatch(phone):
        return "+92" + phone[1:]
    if INTERNATIONAL_MOBILE.fullmatch(phone):
        return "+" + phone.removeprefix("+")
    raise ValueError("Enter a mobile number, for example 03001234567 or +923001234567.")


LICENSE_FORMAT = re.compile(r"LN-[0-9]{3}")


def _check_license(license_number: str) -> str:
    """LN- and 3 digits, for example LN-123 (DECISIONS.md, 2 Dec 2026). Must match
    getLicenseError() in frontend/src/lib/validators.js."""
    if not LICENSE_FORMAT.fullmatch(license_number):
        raise ValueError("Enter LN- and 3 digits, for example LN-123.")
    return license_number


# Trimmed and in capitals before it is checked, so "ln-123 " is saved as "LN-123".
LicenseNumber = Annotated[
    str,
    StringConstraints(strip_whitespace=True, to_upper=True, max_length=20),
    AfterValidator(_check_license),
]

# Can be empty. Every form that takes a phone number uses this field.
Phone = Annotated[
    str,
    StringConstraints(strip_whitespace=True, max_length=30),
    AfterValidator(normalise_phone),
]
