"""Chest X-ray files in a private Supabase Storage bucket (DECISIONS.md, F12). Files are never
public: only the backend reads them, after checking who is asking."""

import json
import logging
import secrets
import uuid

from app.core.errors import AppError
from app.core.supabase import SupabaseUnavailable, call_supabase

logger = logging.getLogger(__name__)

BUCKET = "chest-xrays"
NOT_STORED = "The chest X-ray could not be stored. Nothing was saved. Try again in a few minutes."


def new_path(patient_id: uuid.UUID, extension: str) -> str:
    """A random name that cannot be guessed (CONVENTIONS.md: store uploads privately)."""
    return f"{patient_id}/{secrets.token_hex(16)}.{extension}"


def save(path: str, data: bytes, content_type: str) -> None:
    status = _upload(path, data, content_type)
    if status in (400, 404) and _create_bucket():
        status = _upload(path, data, content_type)
    if status != 200:
        logger.error("Chest X-ray not stored: HTTP %s", status)
        raise AppError(503, "STORAGE_UNAVAILABLE", NOT_STORED)


def remove(path: str) -> None:
    """Used when the database could not save the upload, so no file is left behind."""
    try:
        call_supabase(
            f"/storage/v1/object/{BUCKET}",
            method="DELETE",
            data=json.dumps({"prefixes": [path]}).encode(),
            content_type="application/json",
        )
    except SupabaseUnavailable:
        logger.error("A chest X-ray file could not be removed after a failed upload.")


def _upload(path: str, data: bytes, content_type: str) -> int:
    try:
        return call_supabase(
            f"/storage/v1/object/{BUCKET}/{path}", data=data, content_type=content_type
        )[0]
    except SupabaseUnavailable as error:
        raise AppError(503, "STORAGE_UNAVAILABLE", NOT_STORED) from error


def _create_bucket() -> bool:
    """The first upload on a new Supabase project makes the private bucket."""
    body = {"id": BUCKET, "name": BUCKET, "public": False}
    try:
        status, _ = call_supabase(
            "/storage/v1/bucket", data=json.dumps(body).encode(), content_type="application/json"
        )
    except SupabaseUnavailable:
        return False
    return status in (200, 409)
