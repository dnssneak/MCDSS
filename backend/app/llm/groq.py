"""Calls the Groq chat API for the Assistant. To use another provider, replace this file."""

import json
import logging
import urllib.error
import urllib.request
from http.client import HTTPException

from app.core.config import get_settings

logger = logging.getLogger(__name__)

URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-120b"
TIMEOUT_SECONDS = 20
MAX_REPLY_TOKENS = 1000

Message = dict[str, str]  # {"role": ..., "content": ...}


class LlmError(Exception):
    """There is no usable reply."""


def get_json_reply(messages: list[Message], schema: dict) -> dict:
    """Groq does not keep the conversation, so `messages` must hold everything it needs."""
    key = get_settings().groq_api_key.get_secret_value()
    if not key:
        logger.error("Assistant not available: GROQ_API_KEY is missing in .env.")
        raise LlmError
    body = {
        "model": MODEL,
        "messages": messages,
        "reasoning_effort": "low",
        "include_reasoning": False,
        "max_completion_tokens": MAX_REPLY_TOKENS,
        "response_format": {
            "type": "json_schema",
            "json_schema": {"name": "assistant_reply", "strict": True, "schema": schema},
        },
    }
    request = urllib.request.Request(
        URL,
        data=json.dumps(body).encode(),
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "User-Agent": "api-client/1.0",  # Python's own name can be blocked
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            reply = json.load(response)
        return json.loads(reply["choices"][0]["message"]["content"])
    except urllib.error.HTTPError as error:
        logger.error("Groq refused the request: HTTP %s", error.code)
        raise LlmError from error
    except (OSError, HTTPException, ValueError, LookupError, TypeError) as error:
        # Only the type is logged, because the reply could repeat what the user wrote.
        logger.error("No usable reply from Groq: %s", type(error).__name__)
        raise LlmError from error
