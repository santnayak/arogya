# Arogya Documentation

Welcome to the documentation for **Arogya** — a private, self-hostable longitudinal health tracking system.

> **Your health data. Your infrastructure. Your control.**

This folder contains human-readable documentation describing the product vision, architecture, domain data models, and security principles.

---

## Documentation Index

| Document | Description |
| --- | --- |
| [Product Vision & Requirements](product.md) | Problem statement, core philosophy, non-goals, and long-term product vision. |
| [System Architecture](architecture.md) | Modular monolith architecture, FastAPI API layer, persistence with PostgreSQL, client boundary isolation, and technology stack. |
| [Domain & Data Model](data-model.md) | Core timeline concepts, measurement precision, symptom scoring, provenance tracking, and data integrity guarantees. |
| [Security & Privacy](security-and-privacy.md) | Privacy-first principles, local trust boundaries, log redaction, sensitive health data protection, and self-hosting security. |

---

## Quick Reference

- **Backend:** Python 3.12+, FastAPI, SQLAlchemy, Alembic, PostgreSQL.
- **Frontend / Web Client:** React, TypeScript, Vite, Tailwind CSS.
- **Local Deployment:** Docker & Docker Compose (`docker compose up -d`).
- **Interactive API Docs:** Available at `http://localhost:4001/docs` (or port configured in `.env`).
- **Feature Plans & Implementation Specs:** See the [plans](../plans/README.md) directory for technical specifications, current status, and development roadmaps meant for development agents.
