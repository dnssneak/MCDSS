"""Limits how often a user, or an email, can do something. Counted in memory, so a restart
resets it."""

import time
from collections import defaultdict, deque
from collections.abc import Hashable
from threading import Lock


class RateLimiter:
    def __init__(self, limit: int, seconds: int) -> None:
        self._limit = limit
        self._seconds = seconds
        self._times: defaultdict[Hashable, deque[float]] = defaultdict(deque)
        self._lock = Lock()  # requests run on several threads

    def allow(self, key: Hashable) -> bool:
        """Counts this try only if it is allowed."""
        now = time.monotonic()
        with self._lock:
            times = self._times[key]
            while times and now - times[0] >= self._seconds:
                times.popleft()
            if len(times) >= self._limit:
                return False
            times.append(now)
            return True
