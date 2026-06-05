from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "URL Shortener"
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db: str = "urlshortener"
    redis_url: str = "redis://localhost:6379"
    base_url: str = "http://localhost:8000"
    short_code_length: int = 7
    url_cache_ttl: int = 3600
    rate_limit_requests: int = 100
    rate_limit_window: int = 60

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
