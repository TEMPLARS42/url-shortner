from app.database import get_db
from app.models.analytics import ClickEvent, AnalyticsSummary, DayCount, ReferrerCount, CountryCount


async def save_click_event(event: ClickEvent) -> None:
    db = get_db()
    await db.analytics.insert_one(event.model_dump())


async def get_analytics_summary(short_code: str) -> AnalyticsSummary:
    db = get_db()

    base_match = {"$match": {"short_code": short_code}}

    total_pipeline = [base_match, {"$count": "total"}]
    unique_pipeline = [base_match, {"$group": {"_id": "$ip"}}, {"$count": "unique"}]
    by_day_pipeline = [
        base_match,
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$clicked_at"}},
            "count": {"$sum": 1},
        }},
        {"$sort": {"_id": 1}},
        {"$limit": 30},
    ]
    referrers_pipeline = [
        base_match,
        {"$group": {"_id": "$referrer", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    countries_pipeline = [
        base_match,
        {"$group": {"_id": "$country", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    devices_pipeline = [
        base_match,
        {"$group": {"_id": "$device_type", "count": {"$sum": 1}}},
    ]

    total_r = await db.analytics.aggregate(total_pipeline).to_list(1)
    unique_r = await db.analytics.aggregate(unique_pipeline).to_list(1)
    by_day_r = await db.analytics.aggregate(by_day_pipeline).to_list(30)
    referrers_r = await db.analytics.aggregate(referrers_pipeline).to_list(5)
    countries_r = await db.analytics.aggregate(countries_pipeline).to_list(5)
    devices_r = await db.analytics.aggregate(devices_pipeline).to_list(10)

    return AnalyticsSummary(
        short_code=short_code,
        total_clicks=total_r[0]["total"] if total_r else 0,
        unique_clicks=unique_r[0]["unique"] if unique_r else 0,
        clicks_by_day=[DayCount(date=d["_id"], count=d["count"]) for d in by_day_r],
        top_referrers=[ReferrerCount(referrer=r["_id"] or "Direct", count=r["count"]) for r in referrers_r],
        top_countries=[CountryCount(country=c["_id"] or "Unknown", count=c["count"]) for c in countries_r],
        device_breakdown={d["_id"] or "Unknown": d["count"] for d in devices_r},
    )
