# Arogya — Application Master Build Plan

**Status:** Active Roadmap  
**Target Audience:** AI Coding Agents & Maintainers  
**Governing Rules:** [AGENT.md](../../AGENT.md)  
**Related Docs:** [Product](../../docs/product.md), [Architecture](../../docs/architecture.md), [Data Model](../../docs/data-model.md), [Security & Privacy](../../docs/security-and-privacy.md)

---

## 1. Executive Summary & Purpose

Arogya is a private, self-hostable longitudinal health record. It is built as a clean modular monolith using FastAPI, SQLAlchemy, Alembic, PostgreSQL, and a React/TypeScript frontend.

This master plan defines the phased roadmap to build Arogya into a production-grade, self-hostable health platform. Agents working on Arogya must execute tasks strictly according to the phase sequence, respecting the core rule: **do not implement speculative abstractions or unrequested features**.

---

## 2. Current Baseline (What is Already Built)

```text
┌────────────────────────────────────────────────────────┐
│                      Current State                     │
├──────────────────────────┬─────────────────────────────┤
│ Backend API              │ Python 3.12+, FastAPI       │
│ Database & Migrations    │ PostgreSQL, Alembic         │
│ Core Metrics             │ Glucose, Weight, BP         │
│ Symptoms                 │ Name, Severity (1-5), Notes │
│ Timeline                 │ Chronological, Pagination   │
│ Dashboard API            │ 7d / 30d Aggregations       │
│ Web UI                   │ React, Vite, Tailwind CSS   │
│ Testing                  │ Synthetic Pytest Suite      │
└──────────────────────────┴─────────────────────────────┘
```

The foundation is solid:
1. `F001` (Measurements: Glucose, Weight, Blood Pressure with exact numeric decimal strings and units).
2. `F002` (Symptoms: Name, 1–5 severity scale, notes).
3. `F003` (Timeline: Unified chronological event list with ISO 8601 UTC timestamps).
4. `F004` (Delete records: Safe permanent deletion of individual observations).
5. `F005` (Local development: Docker Compose for API and DB).
6. `F010` (Web Dashboard: Basic aggregate summary cards and symptom table).

---

## 3. Staged Implementation Roadmap

```mermaid
flowchart TD
    M1["Milestone 1: Web & Compose Unification"] --> M2["Milestone 2: Installable PWA & Offline Shell"]
    M2 --> M3["Milestone 3: Authentication & Secure Deployment"]
    M3 --> M4["Milestone 4: Core Domain Expansion (Meds, Routines, Vitals)"]
    M4 --> M5["Milestone 5: Data Sovereignty (Export, Import, Backup)"]
    M5 --> M6["Milestone 6: Native Mobile Companion (iOS / Android)"]
    M6 --> M7["Milestone 7: Private Longitudinal Intelligence (Local AI)"]
```

---

### Milestone 1: Web & Compose Unification
**Objective:** Run the full frontend and backend stack seamlessly with a single `docker compose up -d` command.

- [x] **1.1 Docker Compose Web Service**: Add the `web` service (Nginx container serving built static assets and proxying `/api/` and `/health` to `api:8000`).
- [x] **1.2 Port Binding & Environment Cleanup**: Expose web on port `4002` (via `WEB_PORT` from `.env`). Keep the backend API available on `API_PORT` (default `4001`).
- [ ] **1.3 Automated Frontend Tests**: Integrate Vitest/Playwright smoke test commands into development check workflows.
- [ ] **1.4 Verification Gate**: `docker compose up -d --build` loads the React app at `http://localhost:4002` with functioning API requests out of the box.

---

### Milestone 2: Installable PWA & Offline Shell
**Objective:** Turn the web client into an installable progressive web app for phone and desktop without compromising privacy (see [plans/pwa-plan.md](pwa-plan.md)).

- [ ] **2.1 Web App Manifest & Branding**:
  - `web/manifest.json` with stable app metadata (`id`, `name: Arogya`, `display: standalone`).
  - Generate clean local icons (192px, 512px, maskable, Apple touch icon) matching the slate/indigo theme.
  - Update HTML metadata (viewport, theme color, link tags).
- [ ] **2.2 Responsive & Touch UX**:
  - Comfortable touch targets (minimum 44x44px), safe-area padding for mobile notches.
  - Smooth mobile keyboard handling in observation forms.
- [ ] **2.3 Privacy-Preserving Service Worker**:
  - Precache static app shell and bundled assets only.
  - Strict network-only policy for `/api/*` and health data mutations.
  - Clean offline fallback screen indicating the need for connection to the Arogya host.
  - Zero caching of health data in unencrypted browser storage (localStorage/IndexedDB).
- [ ] **2.4 Verification Gate**: PWA can be installed on iOS Safari and Android Chrome; offline launch displays informative static shell without leaking or fabricating health records.

---

### Milestone 3: Authentication & Secure Remote/Phone Deployment
**Objective:** Enable secure access from phones and remote personal devices without exposing health data on open networks.

- [ ] **3.1 Single-User Auth Foundation**:
  - Password-based authentication using Argon2id password hashing.
  - Secure, HTTP-only, SameSite cookies for session management.
  - Rate limiting on login attempts to thwart brute force attacks.
- [ ] **3.2 API Route Protection**:
  - Fast-failing authentication dependency on all `/api/v1/*` routes (except explicit health check or login).
  - Explicit logout endpoint invalidating the session cookie.
- [ ] **3.3 Secure Self-Hosting Blueprint**:
  - Document HTTPS setup via Caddy or Nginx reverse proxy with Let's Encrypt or local certificates (mkcert / Tailscale).
  - Production `.env` guidelines and security checklist.
- [ ] **3.4 Verification Gate**: Unauthenticated API calls return HTTP 401; authenticated sessions allow normal recording and timeline access from phone browsers over HTTPS.

---

### Milestone 4: Core Domain Expansion
**Objective:** Expand health tracking to answer the remaining core questions: *"Am I following the health routines I intended to follow?"* and tracking clinical context.

- [ ] **4.1 Additional Vital Signs**:
  - Expand measurements to support Heart Rate (`bpm`), SpO2 (`%`), Body Temperature (`°C` / `°F`), Respiratory Rate (`breaths/min`).
  - Preserve exact decimal strings and strict unit validation.
- [ ] **4.2 Medication Tracking (F011)**:
  - Record medication catalog (name, dose, unit, frequency).
  - Log medication intake events with timestamps and optional context (taken / skipped / note).
- [ ] **4.3 Health Routines & Habits (F012)**:
  - Track adherence to daily intentions (sleep duration/quality, fasting periods, physical activity).
- [ ] **4.4 Illnesses & Diagnoses (F013)**:
  - Discrete illness episodes linking symptoms, onset, resolution, and medical notes.
- [ ] **4.5 Medical Documents & Lab Attachments (F014)**:
  - Attachment metadata and secure local file storage for lab report PDFs or images.
  - Never upload attachments to external cloud storage.

---

### Milestone 5: Data Sovereignty, Portability & Backups
**Objective:** Guarantee user ownership with zero lock-in and foolproof disaster recovery.

- [ ] **5.1 Comprehensive Export (F020)**:
  - `GET /api/v1/export/json`: Complete machine-readable archive of all observations, symptoms, and metadata.
  - `GET /api/v1/export/csv`: Tabular CSV exports of metric-specific history for external spreadsheets.
- [ ] **5.2 Data Import & Ingestion (F021)**:
  - Import tool for restoring Arogya JSON backups.
  - Importers for common vendor exports (Apple Health export.xml, Google Health Connect, CSV imports).
  - Strict provenance tagging: mark imported data as `source: import` (never fabricate manual entry).
- [ ] **5.3 Automated Local Backup (F022)**:
  - Simple CLI script or container for scheduled encrypted PostgreSQL dumps.

---

### Milestone 6: Native Mobile Clients
**Objective:** High-performance, offline-first mobile apps for iOS and Android in `mobile/`.

- [ ] **6.1 Mobile Framework Selection**: React Native (Expo) or Flutter targeting the versioned `/api/v1/` endpoints.
- [ ] **6.2 Local Biometric Security**: FaceID / TouchID lock on app open.
- [ ] **6.3 Quick Add Widgets**: Lock-screen and home-screen shortcuts for rapid symptom and glucose entry.
- [ ] **6.4 Background Sync**: Optional opt-in sync with Apple HealthKit or Android Health Connect.

---

### Milestone 7: Private Longitudinal Health Intelligence
**Objective:** Derive meaningful longitudinal insights and trend analysis while respecting strict privacy rules.

- [ ] **7.1 Deterministic Longitudinal Trends**:
  - Rolling averages (7-day, 30-day, 90-day moving averages).
  - Estimated HbA1c based on longitudinal glucose logs.
  - Symptom recurrence frequency and correlation matrices with measurements.
- [ ] **7.2 Interactive Trend Visualizations**:
  - High-performance, accessible, local charting components (SVG/Canvas based, zero external trackers).
- [ ] **7.3 Optional Local AI Assistant (Ollama / LocalAI)**:
  - Completely local LLM running on the user's home server.
  - Strictly follows AI Rules in [AGENT.md](../../AGENT.md):
    - Authoritative source health records remain immutable.
    - AI output clearly labeled as *Derived Interpretation*.
    - Zero data transmitted outside the local machine.

---

## 4. Agent Execution Guidelines for New Features

When an agent is assigned a task from this plan:
1. **Spec First:** Confirm there is a concrete feature specification in `plans/features/` (e.g. `F011-medication-tracking.md`). If not, draft the specification and obtain user alignment first.
2. **Database Migrations:** Add explicit Alembic migrations for new tables or columns. Test reversible downgrade operations (`alembic downgrade -1`).
3. **Backend Implementation:** Implement schemas (Pydantic), models (SQLAlchemy), and endpoints (FastAPI) under `/api/v1/`. Maintain strict validation and log redaction.
4. **Automated Tests:** Write comprehensive unit and integration tests under `tests/`. Verify all tests pass before completing.
5. **Frontend Implementation:** Implement UI components in `web/src/` adhering to the slate/indigo design system.
6. **Documentation Update:** Mark the item complete in this build plan and update the relevant feature spec.
