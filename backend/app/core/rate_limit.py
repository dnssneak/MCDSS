"""Limits how often each user can do something. Counted in memory, so a restart resets it."""

import time
import uuid
from collections import defaultdict, deque
from threading import Lock


class RateLimiter:
    def __init__(self, limit: int, seconds: int) -> None:
        self._limit = limit
        self._seconds = seconds
        self._times: defaultdict[uuid.UUID, deque[float]] = defaultdict(deque)
        self._lock = Lock()  # requests run on several threads

    def allow(self, user_id: uuid.UUID) -> bool:
        """Counts this try only if it is allowed."""
        now = time.monotonic()
        with self._lock:
            times = self._times[user_id]
            while times and now - times[0] >= self._seconds:
                times.popleft()
            if len(times) >= self._limit:
                return False
            times.append(now)
            return True
