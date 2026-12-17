# Arogya — Architecture

**Status:** Draft  
**Document:** `docs/architecture.md`  
**Related:** `docs/product.md`

---

# 1. Purpose

This document defines the initial technical architecture of Arogya.

The architecture should optimize for:

- simplicity
- privacy
- self-hosting
- maintainability
- testability
- local development
- future mobile and web clients
- incremental development

Arogya begins as a modular monolith.

Complexity must be introduced only when justified by an actual requirement.

---

# 2. Architecture Overview

Initial architecture:

```text
                 ┌─────────────────────┐
                 │       Clients       │
                 │                     │
                 │ Web        Mobile   │
                 └──────────┬──────────┘
                            │
                         HTTPS
                            │
                            ▼
                 ┌─────────────────────┐
                 │     Arogya API      │
                 │                     │
                 │      FastAPI        │
                 └──────────┬──────────┘
                            │
                 ┌──────────▼──────────┐
                 │ Application/Domain  │
                 │       Layer         │
                 └──────────┬──────────┘
                            │
                 ┌──────────▼──────────┐
                 │    Persistence      │
                 │     SQLAlchemy      │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │     PostgreSQL      │
                 └─────────────────────┘
```

The backend owns the domain model and provides a versioned HTTP API.

Clients must not access PostgreSQL directly.

---

# 3. Initial Technology Stack

## Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic
- PostgreSQL
- pytest

## Web

Planned:

- React
- TypeScript
- Vite

The web application is not required for the initial backend milestone.

## Mobile

Planned:

- React Native
- Expo

The mobile application is not required for the initial backend milestone.

## Deployment

- Docker
- Docker Compose

---

# 4. Architectural Style

Arogya uses a modular monolith.

Logical boundaries should exist inside the application without introducing independently deployed services.

Conceptually:

```text
arogya/
│
├── api/
│
├── domain/
│
├── services/
│
├── persistence/
│
└── core/
```

Exact package names may evolve.

The important requirement is separation of responsibilities.

---

# 5. Layer Responsibilities

## API Layer

Responsible for:

- HTTP requests
- request validation
- response serialization
- HTTP status codes
- API routing

The API layer should contain minimal business logic.

---

## Domain Layer

Responsible for:

- health-domain concepts
- domain rules
- domain validation
- event semantics

The domain layer should not depend directly on HTTP concepts.

---

## Application / Service Layer

Responsible for:

- application use cases
- orchestration
- interactions between domain and persistence

Examples:

```text
record measurement
record symptom
retrieve timeline
delete event
```

---

## Persistence Layer

Responsible for:

- PostgreSQL interaction
- SQLAlchemy models
- repositories/query operations
- transaction handling

Persistence concerns should not leak unnecessarily into the API contract.

---

# 6. API

All application APIs should be versioned.

Initial prefix:

```text
/api/v1/
```

Example:

```text
POST /api/v1/measurements
POST /api/v1/symptoms

GET  /api/v1/timeline
```

A health endpoint should exist independently:

```text
GET /health
```

API contracts must use explicit request and response schemas.

Database models must not automatically become public API contracts.

---

# 7. Database

PostgreSQL is the canonical structured datastore.

Schema changes must be managed using Alembic migrations.

Application startup must not depend on implicit schema creation.

Development and production should use the same database technology where practical.

SQLite should not become a substitute production architecture merely for testing convenience.

---

# 8. Health Timeline

The Health Timeline is a core architectural concept.

Different domain events should eventually be retrievable through a common chronological interface.

Example:

```text
Measurement ─────┐
Symptom ─────────┤
Medication ──────┤
Illness ─────────┼──► Timeline Query ──► API
Diagnosis ───────┤
Document ────────┤
Note ────────────┘
```

Not all event types must exist initially.

The architecture should support incremental introduction of event types without requiring unrelated infrastructure.

---

# 9. File Storage

Medical document support is planned but not part of the initial milestone.

When introduced, document binaries should not be stored directly inside normal relational tables unless explicitly justified.

Possible future storage:

```text
Local filesystem
        OR
S3-compatible storage
```

PostgreSQL should retain metadata and references.

The initial architecture must not require object storage.

---

# 10. Authentication

Authentication is not required for the first local development milestone unless specified by a feature specification.

This does not mean authentication is optional for eventual network-accessible deployment.

Before Arogya is exposed beyond trusted local development environments, authentication and authorization must be implemented.

---

# 11. Deployment

The initial deployment model is Docker Compose.

Conceptually:

```text
docker compose
│
├── api
│
└── postgres
```

Future components may be introduced when required.

The target developer experience is:

```bash
docker compose up -d
```

Arogya must not require a public cloud platform.

---

# 12. Development Environments

Supported development hosts:

- macOS
- Windows

Docker should provide consistent infrastructure across development environments.

Host-specific setup should be minimized.

---

# 13. Configuration

Runtime configuration should use environment variables.

Example categories:

```text
DATABASE_URL
ENVIRONMENT
LOG_LEVEL
```

Secrets must never be committed.

A safe:

```text
.env.example
```

should document required configuration.

---

# 14. Logging

Logging should focus on operational behavior.

Examples:

- application startup
- database connectivity
- request failures
- unexpected exceptions

Avoid logging sensitive health payloads.

Request bodies containing health information should not be routinely logged.

---

# 15. Observability

Initial observability requirements are deliberately small.

Basic structured application logs are sufficient.

Do not introduce:

- Prometheus
- Grafana
- OpenTelemetry
- distributed tracing
- external telemetry

until an actual requirement exists.

---

# 16. Background Processing

The initial architecture has no dedicated background worker.

Do not introduce:

- Celery
- Redis queues
- RabbitMQ
- NATS
- Kafka

until background execution is required.

Future reminders, document processing, or imports may justify asynchronous execution.

That decision should be made when those features are specified.

---

# 17. External Integrations

External health integrations are future capabilities.

Examples:

- Samsung Health
- Health Connect
- Apple Health
- RENPHO
- wearable devices

The initial architecture must not depend on them.

Imported information must eventually retain provenance.

---

# 18. AI Architecture

AI is explicitly outside the initial architecture.

Future architecture may include:

```text
PostgreSQL
     │
     ▼
Deterministic Analysis
     │
     ▼
Local LLM
```

The database remains authoritative.

An LLM must never become the canonical health datastore.

---

# 19. Scaling Philosophy

Arogya is initially a personal application.

Optimize for:

```text
correctness
simplicity
privacy
maintainability
```

rather than hypothetical scale.

Do not architect for millions of users before such a requirement exists.

PostgreSQL and a single application process are sufficient starting assumptions.

---

# 20. Architecture Decision Rule

Before adding architectural complexity, answer:

1. What current requirement requires this?
2. Why can't the existing architecture satisfy it?
3. What operational burden does it introduce?
4. What privacy implications does it introduce?
5. Can the decision be postponed?

If there is no concrete current requirement, postpone the complexity.

---

# 21. Initial Architecture Boundary

For the first milestone:

```text
HTTP
 ↓
FastAPI
 ↓
Application logic
 ↓
SQLAlchemy
 ↓
PostgreSQL
```

That is sufficient.

Do not expand the architecture without a specification requiring it.