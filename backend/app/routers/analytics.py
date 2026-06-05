from fastapi import APIRouter
from app.models.analytics import AnalyticsSummary
from app.services.analytics_service import get_analytics_summary
from app.redis_client import get_analytics_queue

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/queue-depth")
async def queue_depth():
    counts = await get_analytics_queue().getJobCounts("waiting", "active", "failed")
    return counts


@router.get("/{short_code}", response_model=AnalyticsSummary)
async def analytics(short_code: str):
    return await get_analytics_summary(short_code)
