"""Chest X-ray files in a private Supabase Storage bucket (DECISIONS.md, F12). Files are never
public: only the backend reads them, after checking who is asking."""

import json
import logging
import secrets
import threading
import time
import uuid

from app.core.errors import AppError
from app.core.supabase import SupabaseUnavailable, call_supabase, fetch_supabase

logger = logging.getLogger(__name__)

BUCKET = "chest-xrays"
NOT_STORED = "The chest X-ray could not be stored. Nothing was saved. Try again in a few minutes."
NOT_LOADED = "The chest X-ray is stored, but it could not be loaded. Try again."
# Enough for the image size in any PNG, and in a JPEG unless a large preview comes first.
HEADER_BYTES = 256 * 1024
SIZES_TIMEOUT_SECONDS = 5
# Waits between tries when storage cannot remove a file: after 2 s, then after 20 s.
REMOVE_RETRY_SECONDS = (2, 20)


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


def _remove_now(paths: list[str]) -> bool:
    try:
        status, _ = call_supabase(
            f"/storage/v1/object/{BUCKET}",
            method="DELETE",
            data=json.dumps({"prefixes": paths}).encode(),
            content_type="application/json",
        )
    except SupabaseUnavailable:
        status = 0
    if status != 200:
        logger.warning("Chest X-ray file(s) not removed yet: HTTP %s", status)
    return status == 200


def _remove_with_retries(paths: list[str]) -> None:
    for wait in (*REMOVE_RETRY_SECONDS, None):
        if _remove_now(paths):
            return
        if wait is None:
            logger.error("%s chest X-ray file(s) could not be removed.", len(paths))
            return
        time.sleep(wait)


def remove(*paths: str) -> None:
    """After a failed upload, and after the database has deleted X-rays (an approved request
    or a deleted patient). Runs in the background and tries again if storage cannot be
    reached, so the user does not wait for it; a file still left is logged, not shown."""
    if paths:
        threading.Thread(target=_remove_with_retries, args=(list(paths),), daemon=True).start()


def _get(path: str, extra_headers: dict[str, str] | None = None) -> tuple[bytes, dict[str, str]]:
    try:
        status, body, headers = fetch_supabase(
            f"/storage/v1/object/{BUCKET}/{path}", method="GET", extra_headers=extra_headers
        )
    except SupabaseUnavailable as error:
        raise AppError(503, "IMAGE_UNAVAILABLE", NOT_LOADED) from error
    if status not in (200, 206):
        logger.error("Chest X-ray not loaded: HTTP %s", status)
        raise AppError(503, "IMAGE_UNAVAILABLE", NOT_LOADED)
    return body, headers


def load(path: str) -> bytes:
    """The whole file, for the viewer and thumbnails."""
    return _get(path)[0]


def load_start(path: str) -> tuple[bytes, int]:
    """The first bytes and the file's full size, so XR-12 can show the size and resolution
    without downloading the whole image."""
    body, headers = _get(path, {"Range": f"bytes=0-{HEADER_BYTES - 1}"})
    content_range = {name.lower(): value for name, value in headers.items()}.get("content-range")
    total = content_range.rpartition("/")[2] if content_range else ""
    return body, int(total) if total.isdigit() else len(body)


def get_sizes(patient_id: uuid.UUID) -> dict[str, int]:
    """The size of each of a patient's files, by path, in one call (XR-01). Sizes are extra
    detail, so the list does not wait long for them."""
    body = {"prefix": str(patient_id), "limit": 1000}
    try:
        status, reply = call_supabase(
            f"/storage/v1/object/list/{BUCKET}",
            data=json.dumps(body).encode(),
            content_type="application/json",
            timeout=SIZES_TIMEOUT_SECONDS,
        )
    except SupabaseUnavailable:
        return {}
    if status != 200:
        return {}
    return {
        f"{patient_id}/{item['name']}": (item.get("metadata") or {}).get("size", 0)
        for item in json.loads(reply)
    }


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
