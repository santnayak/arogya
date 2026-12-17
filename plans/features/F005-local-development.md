# F005 — Local development environment

**Status:** Draft  
**Milestone:** Initial backend MVP  
**Related:** [Architecture](../../docs/architecture.md), [Security](../../docs/security-and-privacy.md)

## Goal

As a developer on macOS or Windows, I want to run the API and PostgreSQL with Docker Compose so that I can implement and test small features consistently.

## Scope

A FastAPI application, PostgreSQL, explicit configuration, migrations, a health endpoint, and documented local commands. No frontend, mobile application, worker, external telemetry, authentication, or public deployment.

## Requirements

- Define API and PostgreSQL services in root `docker-compose.yml`.
- Bind the API to host loopback only, using port 8000 by default. PostgreSQL has no published host port and is reachable by the API through the Compose network.
- Use a named volume for PostgreSQL persistence.
- Read credentials and runtime configuration from environment variables. Provide `.env.example` with synthetic placeholders; keep `.env` ignored.
- Require explicit configuration: do not silently fall back to production credentials or a different database engine.
- Provide Alembic configuration. Apply committed migrations explicitly before the API accepts health-record requests; do not use automatic ORM table creation.
- A clean checkout with Docker Compose and documented environment configuration starts with `docker compose up -d --build`.
- Document configuration, startup, migrations, logs, shutdown, and PostgreSQL-backed test commands in the root README when implemented.
- Ordinary shutdown and restart preserve stored records. Volume deletion must be documented as destructive and must not occur during normal startup or tests.
- Integration tests use an isolated test database and synthetic records; they must never clear the development database.

## Health API

`GET /health` is outside `/api/v1/`.

Return HTTP 200 with `{"status":"ok"}` when the application can connect to PostgreSQL. Return HTTP 503 with `{"status":"unavailable"}` when it cannot. Do not return credentials, connection strings, versions, stack traces, or database internals. This is a connectivity check, not a full schema or security audit.

## Acceptance criteria and verification

1. The documented startup procedure works on a clean environment and exposes the API through loopback only.
2. PostgreSQL is reachable from the API but has no published host port.
3. `/health` returns the specified response for available and unavailable databases.
4. Missing configuration fails clearly without logging secrets.
5. Alembic upgrades a fresh database to the currently committed schema; startup does not implicitly create tables.
6. Once F001/F002 are implemented, committed records survive normal Compose shutdown and restart.
7. Tests run against an isolated PostgreSQL database and leave development records intact.
8. Configuration and commands are usable on macOS and Windows without requiring host-specific shell scripts.
