"""Chest X-rays (UC-07, SFR-006, SFR-008). The file name, size, resolution and uploader are not
columns of ChestXRay (D19 in DECISIONS.md): the name and uploader come from the upload's log
entry, and the size and resolution from the file."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.core.display_ids import format_xray_id
from app.models import ChestXRay, ProcessingStatus
from app.services.xray_checks import CheckedImage
from app.services.xray_view_service import XRayRow


class ChestXRayItem(BaseModel):
    """One card on XR-01, and the Latest chest X-ray card on PT-08."""

    xray_id: uuid.UUID
    display_id: str
    file_name: str
    image_format: str
    size: int  # bytes
    uploaded_at: datetime
    uploaded_by: str | None
    processing_status: ProcessingStatus

    @classmethod
    def from_row(cls, row: XRayRow) -> "ChestXRayItem":
        return cls(
            **_columns(row.xray),
            file_name=row.file_name,
            size=row.size,
            uploaded_by=row.uploaded_by,
        )


class ChestXRayOut(ChestXRayItem):
    """XR-12, and the reply to an upload (XR-11)."""

    width: int
    height: int

    @classmethod
    def from_view(cls, row: XRayRow, dimensions: tuple[int, int]) -> "ChestXRayOut":
        width, height = dimensions
        return cls(**ChestXRayItem.from_row(row).model_dump(), width=width, height=height)

    @classmethod
    def from_upload(
        cls, xray: ChestXRay, file_name: str, size: int, checked: CheckedImage, uploaded_by: str
    ) -> "ChestXRayOut":
        return cls(
            **_columns(xray),
            file_name=file_name,
            size=size,
            uploaded_by=uploaded_by,
            width=checked.width,
            height=checked.height,
        )


def _columns(xray: ChestXRay) -> dict:
    return {
        "xray_id": xray.xray_id,
        "display_id": format_xray_id(xray.xray_id),
        "image_format": xray.image_format,
        "uploaded_at": xray.uploaded_at,
        "processing_status": xray.processing_status,
    }
