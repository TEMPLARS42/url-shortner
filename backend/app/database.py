from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import get_settings

settings = get_settings()

_client: AsyncIOMotorClient = None
_db: AsyncIOMotorDatabase = None


async def connect_db() -> None:
    global _client, _db
    _client = AsyncIOMotorClient(settings.mongodb_url)
    _db = _client[settings.mongodb_db]
    await _db.urls.create_index("short_code", unique=True)
    await _db.urls.create_index("created_at")
    await _db.urls.create_index([("is_active", 1), ("short_code", 1)])
    await _db.analytics.create_index("short_code")
    await _db.analytics.create_index("clicked_at")
    await _db.analytics.create_index([("short_code", 1), ("ip", 1)])


async def close_db() -> None:
    global _client
    if _client:
        _client.close()


def get_db() -> AsyncIOMotorDatabase:
    return _db
