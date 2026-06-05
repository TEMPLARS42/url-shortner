import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import connect_db, close_db
from app.redis_client import connect_redis, close_redis, init_analytics_queue, close_analytics_queue
from app.routers.urls import router as urls_router
from app.routers.analytics import router as analytics_router
from app.services.queue_worker import start_analytics_worker, stop_analytics_worker

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(name)s - %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    await connect_redis()
    await init_analytics_queue()     # create BullMQ Queue
    await start_analytics_worker()   # create BullMQ Worker — auto-starts
    yield
    await stop_analytics_worker()    # graceful drain + close
    await close_analytics_queue()
    await close_redis()
    await close_db()


app = FastAPI(
    title="URL Shortener API",
    description="Scalable URL shortening with Redis caching, async analytics queue, and MongoDB storage.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(urls_router)
app.include_router(analytics_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
