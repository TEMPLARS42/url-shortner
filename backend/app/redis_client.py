from urllib.parse import urlparse
import redis.asyncio as aioredis
from bullmq import Queue
from app.config import get_settings

settings = get_settings()

_redis: aioredis.Redis = None
_analytics_queue: Queue = None

URL_CACHE_PREFIX = "url:"
RATE_LIMIT_PREFIX = "rl:"


def parse_redis_url(url: str) -> dict:
    """Convert redis://host:port/db URL → BullMQ connection dict."""
    parsed = urlparse(url)
    opts = {"host": parsed.hostname or "localhost", "port": parsed.port or 6379}
    if parsed.password:
        opts["password"] = parsed.password
    if parsed.path and parsed.path.lstrip("/"):
        opts["db"] = int(parsed.path.lstrip("/"))
    return opts


async def connect_redis() -> None:
    global _redis
    _redis = await aioredis.from_url(
        settings.redis_url,
        decode_responses=True,
        max_connections=20,
    )


async def close_redis() -> None:
    global _redis
    if _redis:
        await _redis.aclose()


def get_redis() -> aioredis.Redis:
    return _redis


async def init_analytics_queue() -> None:
    global _analytics_queue
    conn_opts = parse_redis_url(settings.redis_url)
    _analytics_queue = Queue("analytics", {"connection": conn_opts})


async def close_analytics_queue() -> None:
    global _analytics_queue
    if _analytics_queue:
        await _analytics_queue.close()


def get_analytics_queue() -> Queue:
    return _analytics_queue


async def enqueue_analytics(event: dict) -> None:
    """Push one click event onto the BullMQ analytics queue."""
    await _analytics_queue.add("click", event)


async def cache_url(short_code: str, original_url: str, ttl: int | None = None) -> None:
    await _redis.setex(f"{URL_CACHE_PREFIX}{short_code}", ttl or settings.url_cache_ttl, original_url)


async def get_cached_url(short_code: str) -> str | None:
    return await _redis.get(f"{URL_CACHE_PREFIX}{short_code}")


async def invalidate_url_cache(short_code: str) -> None:
    await _redis.delete(f"{URL_CACHE_PREFIX}{short_code}")


async def check_rate_limit(ip: str) -> bool:
    key = f"{RATE_LIMIT_PREFIX}{ip}"
    count = await _redis.incr(key)
    if count == 1:
        await _redis.expire(key, settings.rate_limit_window)
    return count <= settings.rate_limit_requests
