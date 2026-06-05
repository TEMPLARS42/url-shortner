from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional


class URLCreate(BaseModel):
    original_url: str
    custom_code: Optional[str] = Field(None, min_length=3, max_length=20, pattern=r"^[a-zA-Z0-9_-]+$")
    expires_in_days: Optional[int] = Field(None, ge=1, le=365)
    title: Optional[str] = Field(None, max_length=100)

    @field_validator("original_url")
    @classmethod
    def normalize_url(cls, v: str) -> str:
        v = v.strip()
        if not v.startswith(("http://", "https://")):
            v = "https://" + v
        return v

    @field_validator("custom_code")
    @classmethod
    def lowercase_code(cls, v: Optional[str]) -> Optional[str]:
        return v.lower() if v else v


class URLResponse(BaseModel):
    id: str
    short_code: str
    short_url: str
    original_url: str
    title: Optional[str] = None
    created_at: datetime
    expires_at: Optional[datetime] = None
    click_count: int = 0
    is_active: bool = True


class URLUpdate(BaseModel):
    is_active: Optional[bool] = None
    title: Optional[str] = Field(None, max_length=100)


class URLStats(BaseModel):
    total_urls: int
    active_urls: int
    total_clicks: int
