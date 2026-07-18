# Auto Fix

On-demand roadside assistance — connects stranded vehicle owners with nearby verified mechanics in real time. Customers request help (flat tire, battery jump, towing, fuel delivery, and more), nearby mechanics get notified instantly, and the customer tracks the mechanic live until arrival.

This repository is being built in phases (see [Project phases](#project-phases)). **Phase 1** — the current phase — delivers a genuinely working core: auth for three roles, vehicle management, the full service-request lifecycle, live WebSocket tracking on an OpenStreetMap/Leaflet map, simulated payments with PDF invoices, ratings, and mechanic earnings. Later phases add a real payment gateway, live chat, SOS, SMS, Google OAuth, and a custom admin dashboard.

## Tech stack

**Backend** — Python, Django, Django REST Framework, PostgreSQL, JWT auth (SimpleJWT), Django Channels + Redis (real-time), Celery + Redis (background jobs), Docker.

**Frontend** — React, Vite, React Router, Tailwind CSS v4, Axios, TanStack React Query, Redux Toolkit, native WebSocket client, React Hook Form, Framer Motion, Leaflet/OpenStreetMap.

## Project structure

```
backend/
  config/               # settings (base/dev/prod), urls, asgi, wsgi, celery bootstrap
  apps/
    authentication/      # custom User model (role: CUSTOMER/MECHANIC/ADMIN), JWT auth
    users/                # CustomerProfile, Vehicle
    mechanics/            # MechanicProfile, documents, working hours, availability
    services/             # Service catalog (flat tire, towing, battery jump, ...)
    bookings/             # Booking state machine, status history, Reviews
    payments/             # Payment (simulated), Invoice (PDF)
    notifications/        # Notification model + notify() helper + email task
    tracking/             # LocationPing, Channels routing for live tracking
    admin_panel/          # Django admin branding/bulk actions
    utils/                # shared base model, permissions, validators, haversine geo
frontend/
  src/
    components/           # ui/ (Button, Card, StatusBadge, ...), map/, nav/
    pages/                # auth/, customer/, mechanic/
    hooks/ services/ store/ context/ layouts/ routes/ constants/
  Dockerfile.prod         # multi-stage build → static files served by nginx
nginx/
  nginx.conf              # reverse proxy: /api, /admin, /ws → backend; /static, /media → volumes
docker-compose.yml        # dev stack (autoreload, bind mounts, Vite dev server)
docker-compose.prod.yml   # production stack (nginx + built static frontend, no autoreload)
DESIGN-mastercard.md     # visual design system reference (colors, type, radii, shadows)
```

## Getting started (Docker Compose — recommended)

Prerequisites: Docker Desktop.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env   # optional — defaults already work with Compose
docker compose up --build
```

This starts:

| Service | URL | Notes |
|---|---|---|
| `frontend` | http://localhost:5173 | Vite dev server |
| `backend` | http://localhost:8000 | Django, served via Daphne (ASGI: HTTP + WebSocket) |
| `backend` admin | http://localhost:8000/admin/ | Django admin |
| `backend` API docs | http://localhost:8000/api/docs/ | Swagger UI (drf-spectacular) |
| `db` | localhost:5433 → container 5432 | Postgres 16 |
| `redis` | localhost:6380 → container 6379 | DB 0 = Celery broker/backend, DB 1 = Channels layer |
| `migrate` | — | One-shot: runs migrations to completion, then exits. `backend`/`celery_worker` wait for it (`service_completed_successfully`) before starting, so they never race to create tables on a fresh database. |
| `celery_worker` | — | Background email/notification tasks |

Create a superuser (one-off, while the stack is running):

```bash
docker compose exec backend python manage.py createsuperuser
```

Services are seeded automatically via a data migration the first time `db` is migrated (flat tire repair, battery jump start, towing, and the rest of the catalog).

## Local development without Docker (backend)

Useful for faster iteration; still points at the Dockerized Postgres/Redis.

```bash
cd backend
python -m venv .venv
./.venv/Scripts/activate        # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements/dev.txt
cp .env.example .env            # then point DATABASE_URL/REDIS_URL at localhost:5433 / localhost:6380
docker compose up -d db redis   # from the repo root, in another terminal
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver      # HTTP only — see note below
```

`manage.py runserver` only serves HTTP. Channels 4.x no longer overrides it, so for WebSocket-dependent features (live tracking, notifications) run Daphne directly, as the `backend` container does:

```bash
daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

Celery worker (needs Redis running):

```bash
celery -A config worker -l info
```

## Local development without Docker (frontend)

```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api` and `/ws` to `http://localhost:8000` (see `vite.config.js`); no separate `.env` is required for local dev against the Dockerized backend.

## Production deployment

`docker-compose.prod.yml` is a separate, production-oriented stack: Postgres, Redis, a one-shot `migrate` service (runs migrations + `collectstatic` before anything else starts, avoiding the table-creation race that happens if two services try to migrate at once), `backend` (Daphne, no autoreload, `config.settings.prod`), `celery_worker`, and `nginx` — a multi-stage build (`frontend/Dockerfile.prod`) that compiles the Vite app to static files and serves them, reverse-proxying `/api/`, `/admin/`, and `/ws/` (with WebSocket upgrade headers) to `backend`, and serving `/static/` and `/media/` directly from shared volumes. `nginx/nginx.conf` resolves the `backend` upstream at request time via Docker's embedded DNS (`resolver 127.0.0.11`) rather than once at config-load, so it starts cleanly even if `backend` isn't up yet and keeps working across `backend` restarts.

```bash
cp backend/.env.example backend/.env   # then fill in real production values — see below
POSTGRES_PASSWORD=<strong-password> docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec backend python manage.py createsuperuser
```

Serves on `http://localhost` (port 80). Before deploying for real, in `backend/.env` set: a strong random `DJANGO_SECRET_KEY`, `DEBUG=False`, `DJANGO_ALLOWED_HOSTS`/`CORS_ALLOWED_ORIGINS`/`FRONTEND_URL` to your real domain(s), and real `EMAIL_*` SMTP credentials (the console backend only makes sense in dev). Put nginx (or this whole stack) behind TLS — `config/settings/prod.py` already sets `SECURE_SSL_REDIRECT`, HSTS, and secure cookie flags assuming HTTPS reaches Django.

## Environment variables

See `backend/.env.example` and `frontend/.env.example` for the full list. Key ones:

- `DATABASE_URL` — Postgres DSN (django-environ format)
- `REDIS_URL` — base Redis URL; Celery uses `/0`, Channels uses `/1` (see `config/settings/base.py`)
- `DJANGO_SECRET_KEY`, `DEBUG`, `DJANGO_ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL`
- `EMAIL_BACKEND` — console backend in dev (prints emails to stdout); set real SMTP creds for prod

## API reference

Full interactive docs at `/api/docs/` (Swagger UI, generated from the live schema at `/api/schema/`). Grouped overview:

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register/{customer,mechanic}/`, `POST /api/auth/login/`, `POST /api/auth/token/refresh/`, `POST /api/auth/logout/`, `POST /api/auth/password-reset/{request,confirm}/`, `GET /api/auth/me/` |
| Users | `GET/PATCH /api/users/profile/`, `GET/POST/PATCH/DELETE /api/users/vehicles/{id}/` |
| Mechanics | `GET/PATCH /api/mechanics/profile/`, `POST/GET/DELETE /api/mechanics/documents/`, `GET/POST/PATCH/DELETE /api/mechanics/working-hours/`, `POST /api/mechanics/location/`, `GET /api/mechanics/nearby/`, `GET /api/mechanics/{id}/`, `GET /api/mechanics/{id}/reviews/`, `GET /api/mechanics/earnings/?period=` |
| Services | `GET /api/services/`, `GET /api/services/{id}/` (read-only; managed via Django admin) |
| Bookings | `POST/GET /api/bookings/`, `GET /api/bookings/{id}/`, `GET /api/bookings/incoming/` (mechanic), `POST /api/bookings/{id}/{accept,reject,on-the-way,arrived,start,complete,cancel}/`, `GET /api/bookings/{id}/history/`, `GET/POST /api/bookings/{id}/review/` |
| Payments | `GET /api/payments/{booking_id}/`, `POST /api/payments/{booking_id}/pay/`, `GET /api/payments/history/`, `GET /api/payments/{booking_id}/invoice/` (PDF) |
| Notifications | `GET /api/notifications/`, `PATCH /api/notifications/{id}/read/`, `PATCH /api/notifications/mark-all-read/` |
| Realtime (WebSocket) | `ws://.../ws/bookings/{id}/?token=<jwt>` (status + location push), `ws://.../ws/notifications/?token=<jwt>` (personal notification push) |

## Design system

The visual identity (warm cream canvas, ink-black pill CTAs, circular portraits, 20px/40px/999px radius scale) is documented in [`DESIGN-mastercard.md`](DESIGN-mastercard.md) and encoded as Tailwind v4 theme tokens in `frontend/src/index.css`.

## Project phases

**Phase 1 (current)**: JWT auth for customer/mechanic/admin roles · vehicle CRUD · service catalog · nearby-mechanic search (haversine, OpenStreetMap/Leaflet, no API key) · full booking state machine (Pending → Accepted → On The Way → Arrived → Started → Completed/Cancelled) with live WebSocket tracking · simulated payments (cash/UPI/card/wallet) with generated PDF invoices · ratings & reviews · mechanic daily/weekly/monthly earnings · Django-admin management console · Swagger API docs.

**Later phases**: real payment gateway (Stripe/Razorpay), Twilio SMS, Google OAuth login, live chat + call-mechanic, SOS button, custom React admin dashboard/analytics, multi-language, favorites, referrals, promo codes, PostGIS-backed geo search.

## Code quality

Backend follows PEP 8; frontend follows standard React/hooks conventions. Business logic that spans a request (e.g. the booking state machine) lives in dedicated `services.py` modules rather than in views, so it stays testable and has one call site regardless of how many endpoints trigger it.
