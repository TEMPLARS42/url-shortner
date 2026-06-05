from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ClickEvent(BaseModel):
    short_code: str
    clicked_at: datetime
    ip: Optional[str] = None
    user_agent: Optional[str] = None
    referrer: Optional[str] = None
    country: Optional[str] = None
    device_type: Optional[str] = None


class DayCount(BaseModel):
    date: str
    count: int


class ReferrerCount(BaseModel):
    referrer: str
    count: int


class CountryCount(BaseModel):
    country: str
    count: int


class AnalyticsSummary(BaseModel):
    short_code: str
    total_clicks: int
    unique_clicks: int
    clicks_by_day: list[DayCount]
    top_referrers: list[ReferrerCount]
    top_countries: list[CountryCount]
    device_breakdown: dict[str, int]
