import string
import random
from datetime import datetime, timedelta
from typing import Optional
from bson import ObjectId
from app.database import get_db
from app.redis_client import cache_url, get_cached_url, invalidate_url_cache
from app.config import get_settings
from app.models.url import URLCreate, URLResponse, URLStats

settings = get_settings()

_CHARS = string.ascii_letters + string.digits


def _generate_code(length: int) -> str:
    return "".join(random.choices(_CHARS, k=length))


def _doc_to_response(doc: dict) -> URLResponse:
    return URLResponse(
        id=str(doc["_id"]),
        short_url=f"{settings.base_url}/{doc['short_code']}",
        short_code=doc["short_code"],
        original_url=doc["original_url"],
        title=doc.get("title"),
        created_at=doc["created_at"],
        expires_at=doc.get("expires_at"),
        click_count=doc.get("click_count", 0),
        is_active=doc.get("is_active", True),
    )


async def create_short_url(url_data: URLCreate) -> URLResponse:
    db = get_db()

    if url_data.custom_code:
        short_code = url_data.custom_code
        if await db.urls.find_one({"short_code": short_code}):
            raise ValueError(f"Code '{short_code}' already taken")
    else:
        for _ in range(10):
            short_code = _generate_code(settings.short_code_length)
            if not await db.urls.find_one({"short_code": short_code}):
                break
        else:
            raise RuntimeError("Could not generate unique short code")

    expires_at = None
    if url_data.expires_in_days:
        expires_at = datetime.utcnow() + timedelta(days=url_data.expires_in_days)

    doc = {
        "short_code": short_code,
        "original_url": url_data.original_url,
        "title": url_data.title,
        "created_at": datetime.utcnow(),
        "expires_at": expires_at,
        "is_active": True,
        "click_count": 0,
    }

    result = await db.urls.insert_one(doc)
    doc["_id"] = result.inserted_id

    cache_ttl = url_data.expires_in_days * 86400 if url_data.expires_in_days else settings.url_cache_ttl
    await cache_url(short_code, url_data.original_url, cache_ttl)

    return _doc_to_response(doc)


async def resolve_url(short_code: str) -> Optional[str]:
    cached = await get_cached_url(short_code)
    if cached:
        return cached

    db = get_db()
    doc = await db.urls.find_one({"short_code": short_code, "is_active": True})
    if not doc:
        return None

    if doc.get("expires_at") and doc["expires_at"] < datetime.utcnow():
        return None

    await cache_url(short_code, doc["original_url"])
    return doc["original_url"]


async def list_urls(skip: int = 0, limit: int = 50) -> list[URLResponse]:
    db = get_db()
    cursor = db.urls.find().sort("created_at", -1).skip(skip).limit(limit)
    return [_doc_to_response(doc) async for doc in cursor]


async def delete_url(short_code: str) -> bool:
    db = get_db()
    result = await db.urls.update_one(
        {"short_code": short_code},
        {"$set": {"is_active": False}},
    )
    await invalidate_url_cache(short_code)
    return result.modified_count > 0


async def increment_click_count(short_code: str) -> None:
    db = get_db()
    await db.urls.update_one({"short_code": short_code}, {"$inc": {"click_count": 1}})


async def get_stats() -> URLStats:
    db = get_db()
    total = await db.urls.count_documents({})
    active = await db.urls.count_documents({"is_active": True})
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$click_count"}}}]
    result = await db.urls.aggregate(pipeline).to_list(1)
    total_clicks = result[0]["total"] if result else 0
    return URLStats(total_urls=total, active_urls=active, total_clicks=total_clicks)
