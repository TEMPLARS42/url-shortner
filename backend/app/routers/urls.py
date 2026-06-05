from fastapi import APIRouter, HTTPException, Request, Depends
from fastapi.responses import RedirectResponse
from datetime import datetime
from app.models.url import URLCreate, URLResponse, URLStats
from app.services.url_service import (
    create_short_url,
    resolve_url,
    list_urls,
    delete_url,
    get_stats,
)
from app.redis_client import enqueue_analytics
from app.middleware.rate_limit import rate_limit

try:
    import user_agents as ua_parser
    _UA_AVAILABLE = True
except ImportError:
    _UA_AVAILABLE = False

router = APIRouter()


def _parse_device(ua_string: str) -> str:
    if not _UA_AVAILABLE or not ua_string:
        return "unknown"
    ua = ua_parser.parse(ua_string)
    if ua.is_mobile:
        return "mobile"
    if ua.is_tablet:
        return "tablet"
    return "desktop"


@router.get("/stats", response_model=URLStats)
async def global_stats():
    return await get_stats()


@router.post("/api/shorten", response_model=URLResponse, dependencies=[Depends(rate_limit)])
async def shorten_url(url_data: URLCreate):
    try:
        return await create_short_url(url_data)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/api/urls", response_model=list[URLResponse])
async def get_urls(skip: int = 0, limit: int = 50):
    return await list_urls(skip=skip, limit=min(limit, 100))


@router.delete("/api/urls/{short_code}")
async def deactivate_url(short_code: str):
    if not await delete_url(short_code):
        raise HTTPException(status_code=404, detail="URL not found")
    return {"message": "URL deactivated"}


@router.get("/{short_code}")
async def redirect(short_code: str, request: Request):
    original_url = await resolve_url(short_code)
    if not original_url:
        raise HTTPException(status_code=404, detail="URL not found or expired")

    ua_string = request.headers.get("user-agent", "")
    device_type = _parse_device(ua_string)

    await enqueue_analytics({
        "short_code": short_code,
        "clicked_at": datetime.utcnow().isoformat(),
        "ip": request.client.host if request.client else None,
        "user_agent": ua_string[:500],
        "referrer": request.headers.get("referer", "") or None,
        "device_type": device_type,
        "country": None,
    })

    return RedirectResponse(url=original_url, status_code=302)
