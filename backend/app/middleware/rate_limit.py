from fastapi import Request, HTTPException
from app.redis_client import check_rate_limit


async def rate_limit(request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    allowed = await check_rate_limit(ip)
    if not allowed:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Try again later.")
