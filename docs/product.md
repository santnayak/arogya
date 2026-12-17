# Arogya — Product Specification

**Status:** Draft  
**Project:** Arogya  
**Document:** `docs/product.md`

---

## 1. Product Vision

Arogya is a private, self-hostable longitudinal health record.

It brings personal health measurements, symptoms, routines, medication events, illnesses, diagnoses, and medical documents into a single user-owned timeline.

The system should help answer three fundamental questions:

1. **What happened?**
2. **What changed over time?**
3. **Am I following the health routines I intended to follow?**

Arogya prioritizes data ownership, privacy, simplicity, and longitudinal understanding over social features, cloud convenience, or commercial monetization.

Arogya is initially being built as a personal project and learning platform.

Commercialization is not a current objective.

---

# 2. Problem

Personal health information is fragmented.

A typical user may have:

- weight stored in a smart-scale vendor application
- activity stored in Samsung Health, Apple Health, Health Connect, Garmin, etc.
- glucose measurements stored in another application or manually recorded
- blood-pressure measurements stored elsewhere
- medication adherence remembered rather than recorded
- symptoms remembered informally
- laboratory reports stored as PDFs
- diagnoses and medical reports distributed across different systems

These systems individually provide useful information but do not create a coherent longitudinal record owned by the user.

Arogya aims to provide that record.

---

# 3. Core Principle

> **Your health data. Your infrastructure. Your control.**

Arogya should remain usable without depending on a proprietary cloud service.

The backend must be capable of running:

- locally
- on a home server
- on a NAS where technically appropriate
- on a private VPS
- on other user-controlled infrastructure

External integrations may exist, but the core system must not depend on them.

---

# 4. Product Principles

## 4.1 Privacy First

Health data is sensitive.

Arogya must minimize unnecessary data exposure.

The application should not require:

- advertising SDKs
- tracking pixels
- third-party behavioral analytics
- unnecessary external telemetry
- cloud-based AI services

Telemetry should be disabled by default unless explicitly introduced and documented.

---

## 4.2 User Ownership

The user owns the health record.

Arogya must eventually provide mechanisms to:

- export data
- import data
- back up data
- restore data
- delete data

The system should avoid proprietary data formats where practical.

---

## 4.3 Local First Where Practical

Core functionality should continue to work without reliance on external services.

The long-term system should support private infrastructure and local processing wherever technically reasonable.

---

## 4.4 Simple Interaction

Recording health information must require minimal effort.

Common actions should take seconds rather than minutes.

Examples:

- record glucose
- record blood pressure
- record weight
- mark medication as taken
- record tiredness
- record fever
- record pain

The application should favor structured quick-entry interfaces over requiring free-form text.

---

## 4.5 Omnichannel

Arogya should eventually support:

- Web
- Mobile

Both clients should operate against the same domain model and backend API.

Future clients should be possible without redesigning the backend.

---

## 4.6 Facts Before Interpretation

Arogya must distinguish between:

1. recorded facts
2. derived metrics
3. generated interpretations

Example:

### Recorded fact

```text
Glucose
142 mg/dL
2026-09-29 07:42
Context: fasting
```

### Derived metric

```text
7-day fasting glucose average:
151 mg/dL
```

### Interpretation

```text
Fasting glucose has decreased compared with the previous seven-day period.
```

Recorded source data must never be silently replaced by derived or AI-generated information.

---

# 5. Health Timeline

The central concept of Arogya is the **Health Timeline**.

Health-related information should be representable chronologically.

Example:

```text
2026-09-29

07:12   Glucose              142 mg/dL
07:15   Medication           Taken
08:05   Blood pressure       128/82 mmHg
18:20   Tiredness            Moderate
21:10   Foot pain            Mild
```

The timeline becomes the canonical history of relevant health events.

---

# 6. Health Events

A health event represents something health-related that occurred at a specific point or period in time.

Conceptually:

```text
HealthEvent
│
├── Measurement
├── Symptom
├── MedicationEvent
├── Illness
├── Diagnosis
├── Document
└── Note
```

Not all event types must be implemented immediately.

---

# 7. Measurements

Measurements represent quantitative health data.

Examples include:

- blood glucose
- weight
- blood pressure
- heart rate
- temperature
- steps
- oxygen saturation
- sleep duration

Measurements should record provenance.

Possible sources include:

```text
manual
device
import
vendor
document
derived
```

The exact provenance model will be specified separately.

---

# 8. Symptoms

Symptoms are first-class health events.

Examples:

- tiredness
- fever
- cold
- cough
- headache
- foot pain
- stomach pain
- dizziness
- other user-defined symptoms

A symptom may eventually contain:

```text
symptom
severity
started_at
ended_at
notes
tags
```

The purpose is longitudinal tracking.

Arogya should eventually be able to answer questions such as:

- How often did I have fever this year?
- How frequently did I report tiredness?
- When did foot pain occur?
- How long did a cold last?
- Which symptoms frequently occur together?

---

# 9. Medication and Routine Adherence

Arogya should eventually distinguish between:

```text
Medication
Routine
ScheduledAction
CompletedAction
MissedAction
```

Example routine:

```text
07:00   Measure fasting glucose
07:05   Morning medication
20:00   Evening medication

Sunday
09:00   Measure weight
```

Arogya should be able to determine adherence.

Example:

```text
Glucose measurement      5 / 7
Morning medication       6 / 7
Evening medication       7 / 7
Weekly weight            1 / 1
```

Reminders and alerts may later be generated from these routines.

Arogya must not infer that medication was taken merely because a reminder was displayed.

---

# 10. Medical Documents

Arogya should eventually support medical documents such as:

- blood reports
- laboratory reports
- doctor letters
- prescriptions
- diagnoses
- imaging reports
- discharge reports

The original document must remain available.

Conceptually:

```text
Original Document
       │
       ├── Metadata
       │
       ├── Extracted structured values
       │
       └── Generated interpretation
```

Extracted or generated information must not silently modify the original document.

---

# 11. Data Provenance

Arogya must preserve where health information originated.

Examples:

```text
manual
Samsung Health
RENPHO
Health Connect
Apple Health
medical document
CSV import
device integration
derived
```

Arogya should distinguish between:

### Sovereign data

```text
Measurement
    ↓
Arogya
```

and:

### Imported vendor data

```text
Measurement
    ↓
Vendor
    ↓
Arogya
```

Importing vendor data into Arogya does not imply that the original collection was private.

---

# 12. Analysis

Arogya should eventually provide deterministic analysis of health data.

Examples:

- averages
- minimums
- maximums
- trends
- adherence percentages
- symptom frequency
- rolling averages
- correlations
- time-period comparisons

These calculations should be performed using deterministic software rather than an LLM whenever practical.

---

# 13. Local AI

Local AI may eventually be used to help interpret the user's longitudinal record.

Potential use cases include:

- summarize recent health changes
- summarize health history before a doctor visit
- identify periods where particular symptoms increased
- explain relationships discovered by deterministic analysis
- query the personal health timeline using natural language
- summarize medical documents

Preferred architecture:

```text
Health Data
    │
    ▼
Deterministic Analysis
    │
    ▼
Structured Results
    │
    ▼
Local LLM
    │
    ▼
Human-readable explanation
```

The LLM should not be the authoritative source of measurements or calculations.

Generated analysis should reference the underlying data where practical.

---

# 14. Safety Boundary

Arogya is a personal health information and tracking system.

It is not intended to:

- diagnose disease
- prescribe medication
- determine medication dosage
- replace medical professionals
- provide emergency medical assessment

The system may summarize and analyze recorded information but should clearly distinguish stored facts from generated interpretation.

---

# 15. Initial Architecture Philosophy

Arogya should begin as a modular monolith.

Prefer:

```text
Web / Mobile
      │
      ▼
Arogya API
      │
      ▼
PostgreSQL
```

Avoid introducing infrastructure without a demonstrated requirement.

The initial project should not require:

- Kubernetes
- message brokers
- Redis
- distributed services
- microservices
- dedicated vector databases
- cloud infrastructure

Complexity must be earned by an actual requirement.

---

# 16. Initial Technology Direction

Current intended stack:

## Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic
- PostgreSQL

## Web

- React
- TypeScript
- Vite

## Mobile

- React Native
- Expo

## Deployment

- Docker
- Docker Compose

These choices are implementation direction rather than permanent product requirements.

Architecture changes require justification.

---

# 17. MVP Scope

The first milestone is intentionally small.

Initial supported health information:

### Measurements

- blood glucose
- weight
- blood pressure

### Symptoms

- arbitrary symptom name
- severity
- timestamp
- optional note

### Core capability

All supported events must be retrievable through a chronological health timeline.

---

# 18. Explicit MVP Non-Goals

The initial milestone does **not** include:

- Samsung Health integration
- RENPHO integration
- Health Connect
- Apple Health
- smartwatch integration
- automatic device synchronization
- medication reminders
- push notifications
- document OCR
- laboratory extraction
- AI
- LLM integration
- dashboards
- advanced charts
- nutrition tracking
- exercise planning
- FHIR integration
- multi-user support
- social features
- monetization

These may be considered later.

Their existence in the product vision does not authorize their implementation.

---

# 19. Development Philosophy

Arogya is also an experiment in spec-driven AI-assisted software development.

The development loop should be:

```text
Problem
   ↓
Specification
   ↓
Acceptance Criteria
   ↓
Implementation
   ↓
Automated Tests
   ↓
Human Review
   ↓
Commit
```

The desired workflow is not:

```text
Large Prompt
   ↓
Large Generated Application
   ↓
Debug Generated Complexity
```

Features should therefore remain small, explicit, testable, and independently reviewable.

---

# 20. Success Criteria

Arogya succeeds if it becomes a system that the user actually trusts and uses consistently.

Success is not measured primarily by:

- number of features
- number of integrations
- lines of code
- AI sophistication
- commercial value

Success is measured by whether Arogya can reliably answer:

> What happened to my health?

> What has changed?

> What am I consistently doing or failing to do?

> Can I access and understand my health history without depending on someone else's platform?

---

# 21. North Star

> **Arogya is a private, self-hostable longitudinal health record that brings measurements, symptoms, routines, medications, and medical documents into one user-owned timeline.**

> **It helps the user remember what happened, understand what changed, and consistently follow health routines.**