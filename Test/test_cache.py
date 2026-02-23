"""Unit tests for TTLCache."""

import time
import pytest
from services.cache import TTLCache


class TestTTLCache:
    """Test suite for TTLCache eviction logic."""

    def test_set_and_get(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        cache.set("key1", "value1")
        assert cache.get("key1") == "value1"

    def test_get_missing_returns_none(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        assert cache.get("nonexistent") is None

    def test_delete_existing_key(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        cache.set("key1", "value1")
        assert cache.delete("key1") is True
        assert cache.get("key1") is None

    def test_delete_missing_key(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        assert cache.delete("nonexistent") is False

    def test_contains(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        cache.set("key1", "value1")
        assert "key1" in cache
        assert "key2" not in cache

    def test_ttl_expiration(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=1)
        cache.set("key1", "value1")
        assert cache.get("key1") == "value1"
        time.sleep(1.1)
        assert cache.get("key1") is None

    def test_max_size_eviction(self) -> None:
        cache: TTLCache[int] = TTLCache(max_size=3, ttl_seconds=60)
        cache.set("a", 1)
        cache.set("b", 2)
        cache.set("c", 3)
        cache.set("d", 4)  # Should evict oldest ("a")
        assert cache.get("a") is None
        assert cache.get("d") == 4
        assert len(cache) == 3

    def test_access_refreshes_ttl(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=3, ttl_seconds=2)
        cache.set("a", "val_a")
        cache.set("b", "val_b")
        time.sleep(1)
        # Access "a" to refresh its TTL
        cache.get("a")
        cache.set("c", "val_c")
        cache.set("d", "val_d")  # Should evict "b" (oldest after refresh), not "a"
        assert cache.get("a") == "val_a"  # Still alive (refreshed)
        assert cache.get("b") is None     # Evicted

    def test_clear(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=60)
        cache.set("a", "1")
        cache.set("b", "2")
        cache.clear()
        assert len(cache) == 0
        assert cache.get("a") is None

    def test_len_excludes_expired(self) -> None:
        cache: TTLCache[str] = TTLCache(max_size=10, ttl_seconds=1)
        cache.set("a", "1")
        cache.set("b", "2")
        assert len(cache) == 2
        time.sleep(1.1)
        assert len(cache) == 0
