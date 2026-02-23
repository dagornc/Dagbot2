"""Thread-safe, TTL-based in-memory cache for Discussion objects."""

import threading
import time
from typing import Dict, Generic, Optional, TypeVar

V = TypeVar("V")


class TTLCache(Generic[V]):
    """Simple in-memory cache with Time-To-Live eviction.

    Parameters:
        max_size: Maximum number of entries before oldest is evicted (LRU-style).
        ttl_seconds: Seconds before an entry expires automatically.
    """

    def __init__(self, max_size: int = 50, ttl_seconds: int = 3600) -> None:
        self._store: Dict[str, tuple[float, V]] = {}
        self._lock = threading.Lock()
        self._max_size = max_size
        self._ttl = ttl_seconds

    def get(self, key: str) -> Optional[V]:
        """Return value if key exists and hasn't expired, else None."""
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            ts, value = entry
            if time.time() - ts > self._ttl:
                del self._store[key]
                return None
            # Refresh timestamp on access (LRU behaviour)
            self._store[key] = (time.time(), value)
            return value

    def set(self, key: str, value: V) -> None:
        """Store a value; evict oldest if over max_size."""
        with self._lock:
            self._store[key] = (time.time(), value)
            self._evict_expired()
            if len(self._store) > self._max_size:
                self._evict_oldest()

    def delete(self, key: str) -> bool:
        """Remove key. Returns True if key existed."""
        with self._lock:
            return self._store.pop(key, None) is not None

    def __contains__(self, key: str) -> bool:
        """Check existence without refreshing TTL."""
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return False
            ts, _ = entry
            if time.time() - ts > self._ttl:
                del self._store[key]
                return False
            return True

    def __len__(self) -> int:
        with self._lock:
            self._evict_expired()
            return len(self._store)

    def _evict_expired(self) -> None:
        """Remove all expired entries (must hold lock)."""
        now = time.time()
        expired = [k for k, (ts, _) in self._store.items() if now - ts > self._ttl]
        for k in expired:
            del self._store[k]

    def _evict_oldest(self) -> None:
        """Remove entries with the oldest timestamp until under max_size (must hold lock)."""
        while len(self._store) > self._max_size:
            oldest_key = min(self._store, key=lambda k: self._store[k][0])
            del self._store[oldest_key]

    def clear(self) -> None:
        """Remove all entries."""
        with self._lock:
            self._store.clear()
