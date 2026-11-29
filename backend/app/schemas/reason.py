"""The required reason for a decision."""

from typing import Annotated

from pydantic import BaseModel, StringConstraints

Reason = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class ReasonIn(BaseModel):
    reason: Reason
