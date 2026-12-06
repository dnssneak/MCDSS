"""Chest X-rays (UC-07, SFR-006). The file name, size and resolution are not columns of
ChestXRay (D19 in DECISIONS.md): the name comes from the upload's log entry, and the size and
resolution from the file."""

import uuid
from datetime import datetime

from pydantic import BaseModel

from app.core.display_ids import format_xray_id
from app.models import ChestXRay, ProcessingStatus
from app.services.xray_checks import CheckedImage


class ChestXRayOut(BaseModel):
    xray_id: uuid.UUID
    display_id: str
    file_name: str
    image_format: str
    size: int  # bytes
    width: int
    height: int
    uploaded_at: datetime
    processing_status: ProcessingStatus

    @classmethod
    def from_upload(
        cls, xray: ChestXRay, file_name: str, size: int, checked: CheckedImage
    ) -> "ChestXRayOut":
        return cls(
            xray_id=xray.xray_id,
            display_id=format_xray_id(xray.xray_id),
            file_name=file_name,
            image_format=xray.image_format,
            size=size,
            width=checked.width,
            height=checked.height,
            uploaded_at=xray.uploaded_at,
            processing_status=xray.processing_status,
        )
