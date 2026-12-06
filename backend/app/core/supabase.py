"""Calls to Supabase's REST APIs: Auth for registration email codes and Storage for chest X-rays
(DECISIONS.md). The secret key can manage the whole project, so it never leaves the server."""

import logging
import urllib.error
import urllib.request

from app.core.config import get_settings

logger = logging.getLogger(__name__)

TIMEOUT_SECONDS = 30


class SupabaseUnavailable(Exception):
    """Supabase is not set up in .env, or could not be reached."""


def call_supabase(
    path: str,
    *,
    method: str = "POST",
    data: bytes | None = None,
    content_type: str = "",
    timeout: float = TIMEOUT_SECONDS,
) -> tuple[int, bytes]:
    """Returns the status and body, also for refusals (4xx and 5xx)."""
    status, body, _ = fetch_supabase(
        path, method=method, data=data, content_type=content_type, timeout=timeout
    )
    return status, body


def fetch_supabase(
    path: str,
    *,
    method: str = "POST",
    data: bytes | None = None,
    content_type: str = "",
    extra_headers: dict[str, str] | None = None,
    timeout: float = TIMEOUT_SECONDS,
) -> tuple[int, bytes, dict[str, str]]:
    """As call_supabase(), with the reply's headers, such as Content-Range."""
    settings = get_settings()
    key = settings.supabase_secret_key.get_secret_value()
    if not settings.supabase_url or not key:
        logger.error("Supabase URL or secret key missing in .env.")
        raise SupabaseUnavailable
    headers = {"apikey": key, **(extra_headers or {})}
    if content_type:
        headers["Content-Type"] = content_type
    if key.startswith("eyJ"):
        # The older service_role key is a token, and also goes in "Authorization". The newer
        # secret keys (sb_secret_...) go only in "apikey".
        headers["Authorization"] = f"Bearer {key}"
    request = urllib.request.Request(
        settings.supabase_url.rstrip("/") + path, data=data, headers=headers, method=method
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, response.read(), dict(response.headers)
    except urllib.error.HTTPError as error:
        # Only the status is logged: the reply could repeat personal details.
        logger.warning("Supabase refused %s %s: HTTP %s", method, path.split("/")[1], error.code)
        return error.code, error.read(), dict(error.headers)
    except OSError as error:
        logger.error("Supabase could not be reached: %s", type(error).__name__)
        raise SupabaseUnavailable from error
