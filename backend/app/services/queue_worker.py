import logging
from datetime import datetime
from bullmq import Worker, Job
from app.redis_client import parse_redis_url
from app.services.analytics_service import save_click_event
from app.services.url_service import increment_click_count
from app.models.analytics import ClickEvent
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

_worker: Worker = None


async def _process_job(job: Job, token: str) -> None:
    """
    BullMQ calls this for every job dequeued from the "analytics" queue.
    Equivalent to the worker callback in JS:  new Worker('analytics', async (job) => { ... })
    """
    data = dict(job.data)
    data["clicked_at"] = datetime.fromisoformat(data["clicked_at"])
    event = ClickEvent(**data)
    await save_click_event(event)
    await increment_click_count(event.short_code)
    logger.debug(f"Processed click: {event.short_code}")


async def start_analytics_worker() -> None:
    global _worker
    conn_opts = parse_redis_url(settings.redis_url)
    _worker = Worker("analytics", _process_job, {"connection": conn_opts})
    logger.info("BullMQ analytics worker started")


async def stop_analytics_worker() -> None:
    global _worker
    if _worker:
        await _worker.close()
        logger.info("BullMQ analytics worker stopped")
