# ✂️ Snip — URL Shortener

A production-grade URL shortening service built with **FastAPI**, **MongoDB**, **Redis**, and **React**. Features async analytics processing via a BullMQ queue, Redis caching layer, and a full analytics dashboard.

![Tech Stack](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=flat-square&logo=mongodb)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)

---

## Features

- 🔗 **URL Shortening** — custom codes, expiry dates, titles
- ⚡ **Redis Cache** — sub-5ms redirects, cache-first lookup
- 📊 **Analytics** — clicks over time, referrers, device breakdown, unique visitors
- 🔄 **Async Queue** — BullMQ processes click events without blocking redirects
- 🛡️ **Rate Limiting** — per-IP Redis sliding window
- 📱 **QR Codes** — per-link QR code generation
- 🐳 **Docker** — single `docker compose up` runs everything

---

## Architecture

```
POST /api/shorten
    → validate (Pydantic) → generate code → MongoDB insert → Redis cache

GET /{short_code}                         [HOT PATH]
    → Redis cache lookup (< 1ms)
    → (miss) MongoDB fallback + re-cache
    → enqueue click event to BullMQ       [non-blocking]
    → HTTP 302 redirect

BullMQ Worker                             [always running]
    → dequeue click event
    → save to MongoDB analytics collection
    → increment click_count on url document

GET /api/analytics/{short_code}
    → 5 MongoDB aggregation pipelines
    → total clicks, unique visitors, clicks/day, referrers, devices
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| API | FastAPI (Python 3.12) | Async REST API |
| Database | MongoDB + Motor | Persistent storage |
| Cache | Redis | URL cache, rate limiting |
| Queue | BullMQ (Python) | Async analytics processing |
| Frontend | React 18 + Vite | UI |
| UI Library | Chakra UI v2 | Component library |
| Charts | Recharts | Analytics graphs |
| Container | Docker Compose | Local dev + deployment |

---

## Project Structure

```
snip/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, lifespan, CORS
│   │   ├── config.py            # Settings via pydantic-settings
│   │   ├── database.py          # MongoDB connection + indexes
│   │   ├── redis_client.py      # Redis cache + BullMQ queue init
│   │   ├── models/
│   │   │   ├── url.py           # URL request/response models
│   │   │   └── analytics.py     # Analytics models
│   │   ├── routers/
│   │   │   ├── urls.py          # POST /shorten, GET /{code}, DELETE
│   │   │   └── analytics.py     # GET /analytics/{code}
│   │   ├── services/
│   │   │   ├── url_service.py       # URL business logic
│   │   │   ├── analytics_service.py # MongoDB aggregations
│   │   │   └── queue_worker.py      # BullMQ Worker
│   │   └── middleware/
│   │       └── rate_limit.py    # Per-IP rate limiting
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UrlShortener.jsx    # Main form
│   │   │   ├── UrlCard.jsx         # Link card with actions
│   │   │   ├── UrlList.jsx         # Searchable, filterable list
│   │   │   ├── AnalyticsModal.jsx  # Charts dashboard
│   │   │   └── StatsOverview.jsx   # Global stats cards
│   │   ├── hooks/
│   │   │   ├── useUrls.js
│   │   │   └── useAnalytics.js
│   │   ├── api/client.js           # Axios instance
│   │   └── theme.js                # Custom Chakra dark theme
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 20+
- MongoDB 7
- Redis 7

### Option A — Docker (Recommended)

```bash
git clone https://github.com/YOUR_USERNAME/snip.git
cd snip

docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

### Option B — Local Dev

**Backend**

```bash
cd backend

python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

pip install -r requirements.txt

cp .env.example .env           # fill in your values

uvicorn app.main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend

npm install
npm run dev
```

> Make sure MongoDB and Redis are running locally before starting the backend.

---

## Environment Variables

```env
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB=urlshortener
REDIS_URL=redis://localhost:6379
BASE_URL=http://localhost:8000
SHORT_CODE_LENGTH=7
URL_CACHE_TTL=3600
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/shorten` | Create short URL |
| `GET` | `/api/urls` | List all URLs |
| `DELETE` | `/api/urls/{code}` | Deactivate URL |
| `GET` | `/{code}` | Redirect to original URL |
| `GET` | `/api/analytics/{code}` | Get click analytics |
| `GET` | `/api/analytics/queue-depth` | BullMQ queue status |
| `GET` | `/stats` | Global stats |
| `GET` | `/health` | Health check |

### POST `/api/shorten`

```json
{
  "original_url": "https://your-long-url.com/path",
  "custom_code": "my-link",
  "expires_in_days": 30,
  "title": "My Link"
}
```

---

## Key Design Decisions

**Why Redis cache on redirects?**
Redirect is the hottest endpoint. Cache-first lookup avoids a MongoDB roundtrip on every click. TTL matches URL expiry so stale entries auto-evict.

**Why BullMQ queue for analytics?**
Writing to MongoDB synchronously on every redirect would add 10–30ms latency. BullMQ decouples the redirect (< 5ms) from analytics writes. The queue also provides automatic retries and failed job visibility — unlike a raw Redis list.

**Why soft delete?**
Deactivating a URL preserves analytics history. Hard delete loses all click data for that code.

---

## License

MIT
