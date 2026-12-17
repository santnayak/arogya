# Arogya

> [!WARNING]
> **Vibe code alert** — Arogya is an experimental project built with AI coding assistants. The current version has no authentication. Keep it on a trusted local machine and use synthetic data until you’ve reviewed the code and verified how it handles sensitive information.

A private, self-hostable health record with measurements and symptoms in one user-owned timeline.

**Your health data. Your infrastructure. Your control.**

The initial backend supports glucose, weight, blood pressure, symptoms, chronological history, and deletion of individual records. It uses FastAPI, SQLAlchemy, Alembic, and PostgreSQL. The React web dashboard includes a timeline and server-backed settings. Native mobile clients are planned.

## Run locally

Install Docker Desktop with Docker Compose, and start Docker. From the repository root:

1. Copy `.env.example` to `.env` (macOS: `cp .env.example .env`; PowerShell: `Copy-Item .env.example .env`).
2. Replace `POSTGRES_PASSWORD` in `.env` with a local password. Keep the other values unless you need to change them.
3. Start the application:

```sh
docker compose up -d --build
```

On this workspace, `.env` is already configured with generated credentials, `API_PORT=4001`, and `WEB_PORT=4002`. Open the web dashboard at **http://localhost:4002** and the interactive API documentation at **http://localhost:4001/docs**. The health check is `/health` (available at **http://localhost:4002/health** and **http://localhost:4001/health**) and returns `{"status":"ok"}` when PostgreSQL is reachable.

Startup waits for PostgreSQL and applies committed Alembic migrations before serving requests. The first build downloads container images and Python dependencies.

The API binds to host loopback; `API_PORT` defaults to 4001. Set a different `API_PORT` in `.env` if that port is occupied. PostgreSQL has no published host port. This milestone has no authentication and is intended for trusted local development; network-accessible deployment requires additional security work. Arogya tracks information and does not diagnose or prescribe treatment.

## API

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/v1/measurements` | Record glucose, weight, or blood pressure |
| POST | `/api/v1/symptoms` | Record a symptom with severity 1–5 |
| GET | `/api/v1/timeline?limit=50&offset=0` | Combined history, newest observations first |
| DELETE | `/api/v1/measurements/{id}` | Permanently delete one measurement |
| DELETE | `/api/v1/symptoms/{id}` | Permanently delete one symptom |
| GET | `/health` | Database connectivity check |

Use **Try it out** in `/docs`. This synthetic glucose example can be submitted to the measurements endpoint:

```json
{
  "metric_type": "glucose",
  "value": "100.25",
  "unit": "mg/dL",
  "observed_at": "2026-09-29T07:30:00+02:00",
  "context": "fasting"
}
```

Weight uses `value` and `kg` or `lb`. Blood pressure uses separate `systolic` and `diastolic` decimal strings with unit `mmHg`. Numeric measurement values must be **strings**, with at most 12 integer digits and 6 fractional digits; incoming units are preserved. Glucose also accepts `mmol/L`.

A synthetic symptom request:

```json
{
  "name": "tiredness",
  "severity": 3,
  "observed_at": "2026-09-29T18:20:00+02:00",
  "note": "Synthetic example."
}
```

Observation timestamps require an explicit offset or `Z`. Responses normalize instants to UTC. Creation timestamps are separate. Creation returns HTTP 201 with a UUID; successful deletion returns HTTP 204. Invalid requests return HTTP 422 without echoing submitted health data.

## Tests and maintenance

Run the PostgreSQL integration suite against a separate, ephemeral test service:

```sh
docker compose --profile test run --build --rm tests
```

Tests refuse to clear any database other than the dedicated `test-db` service. They cover creation, validation, precision, timeline ordering and pagination, deletion, rollback, safe errors, health checks, and reversible migrations. Stop the test database after testing:

```sh
docker compose --profile test stop test-db
```

View operational startup logs or check services:

```sh
docker compose logs api
docker compose ps
```

Request access logs and raw exception tracebacks are suppressed to avoid leaking health data. Startup failures report a generic message; check `.env` and database availability if startup fails.

Migrations run automatically at startup. To apply them manually or inspect the current revision:

```sh
docker compose run --rm api alembic upgrade head
docker compose run --rm api alembic current
```

Stop and restart while preserving records:

```sh
docker compose down
docker compose up -d
```

**Do not use `docker compose down -v` unless you intend to permanently remove the database volume and its records.** Changing credentials in `.env` does not change credentials already initialized in an existing PostgreSQL volume.

Python formatting and lint checks (run in the container):

```sh
docker compose run --rm api ruff check --no-cache arogya migrations tests
docker compose run --rm api ruff format --no-cache --check arogya migrations tests
```

## Repository structure and documentation

| Path | Purpose |
| --- | --- |
| `docs/` | Human-readable documentation: product vision, architecture, data model, security |
| `plans/` | Implementation plans, master build roadmap, and technical feature specifications |
| `AGENT.md` | Agent instructions and development guidelines |
| `backend/` | FastAPI API, domain schemas, persistence, migrations, container definition |
| `tests/` | Synthetic PostgreSQL-backed integration tests |
| `web/` | Web client & PWA (React, TypeScript, Vite, Tailwind CSS) |
| `mobile/` | Mobile client directory |

Read the [documentation](docs/README.md), [master build plan](plans/app-build-plan.md), [feature plans](plans/features/README.md), and [agent instructions](AGENT.md).
