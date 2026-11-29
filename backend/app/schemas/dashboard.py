"""Dashboard numbers (SFR-020)."""

from pydantic import BaseModel


class DashboardOut(BaseModel):
    pending_registrations: int | None  # only for the Head Radiologist
