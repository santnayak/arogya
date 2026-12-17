# Arogya — Agent Development Instructions

This document defines the operating rules for AI coding agents working on the Arogya repository.

These instructions apply to all generated or modified code unless a more specific specification explicitly overrides them.

---

# 1. Project

Arogya is a private, self-hostable longitudinal health tracking system.

Read before making architectural or product decisions:

```text
docs/product.md
docs/architecture.md
docs/data-model.md
docs/security-and-privacy.md
```

Feature-specific specifications and implementation roadmaps live under:

```text
plans/app-build-plan.md
plans/pwa-plan.md
plans/features/
```

---

# 2. Core Development Rule

> **Do not implement functionality that is not required by the current specification.**

Do not anticipate future requirements by building unused abstractions.

Do not add features merely because they appear in the product vision.

The product documentation describes direction.

Feature specifications define implementation scope.

---

# 3. Development Method

Arogya uses spec-driven development.

The expected workflow is:

```text
Read specification / plan
      ↓
Understand acceptance criteria
      ↓
Inspect existing implementation
      ↓
Propose minimal implementation
      ↓
Implement
      ↓
Write/update tests
      ↓
Run tests
      ↓
Review against specification
```

Code should follow the specification.

The specification should not be retroactively rewritten merely to justify generated code.

---

# 4. Before Writing Code

Before implementing a feature:

1. Read `docs/product.md`.
2. Read the relevant feature plan or specification in `plans/features/`.
3. Inspect the existing repository structure.
4. Inspect existing tests.
5. Identify the smallest change satisfying the specification.
6. Identify ambiguities before making significant assumptions.

If requirements are materially ambiguous, stop and request clarification.

Do not silently invent product requirements.

---

# 5. Scope Discipline

Prefer the smallest correct implementation.

Avoid speculative features.

Do not introduce:

- future integrations
- unused configuration
- premature abstractions
- unnecessary background workers
- generic frameworks for hypothetical future use
- infrastructure not required by the current feature

If a feature specification asks for:

```text
POST /observations
```

implement that requirement.

Do not automatically add:

```text
bulk import
GraphQL
WebSockets
caching
event queues
analytics
notifications
```

unless required.

---

# 6. Architecture

Arogya begins as a modular monolith.

Preferred architecture:

```text
Client (Web / PWA / Mobile)
   │
   ▼
FastAPI (/api/v1/...)
   │
   ▼
Domain / Application Logic
   │
   ▼
Persistence (SQLAlchemy / Alembic)
   │
   ▼
PostgreSQL
```

Maintain separation between:

```text
API layer
Domain logic
Persistence
```

Do not distribute the application into microservices without an explicit architectural decision.

---

# 7. Complexity Rule

> **Complexity must be earned by a demonstrated requirement.**

Do not introduce infrastructure simply because it may become useful later.

Unless explicitly required, do not introduce:

- Kubernetes
- Redis
- Kafka
- NATS
- RabbitMQ
- Celery
- Elasticsearch
- vector databases
- microservices
- service meshes
- cloud-specific dependencies

Prefer standard-library or existing-project solutions where practical.

---

# 8. Backend & Frontend Technology

Current backend stack:

```text
Python 3.12+
FastAPI
Pydantic
SQLAlchemy
Alembic
PostgreSQL
pytest
```

Current frontend stack:

```text
React 18+
TypeScript
Vite
Tailwind CSS
Vitest / Playwright
```

Use established project conventions before introducing additional libraries.

Every new runtime dependency must solve a concrete, documented problem.

---

# 9. API Design

API endpoints must live under:

```text
/api/v1/
```

Prefer conventional REST semantics.

Examples:

```text
POST   /api/v1/measurements
POST   /api/v1/symptoms
GET    /api/v1/timeline
DELETE /api/v1/measurements/{id}
DELETE /api/v1/symptoms/{id}
```

Use appropriate HTTP status codes.

API responses must use explicit schemas.

Do not expose raw database models directly as public API contracts.

---

# 10. Data Model Principles

Health data must preserve:

- value (exact decimal precision as numeric strings)
- unit
- timestamp (timezone-aware ISO 8601 UTC)
- provenance where applicable (`manual`, `device`, `import`, `derived`)
- creation metadata where applicable

Timestamps must be timezone-aware.

Do not silently discard timezone information.

Prefer UUIDs for externally visible entity identifiers.

Do not encode every possible health metric as a dedicated database column.

Health-domain modeling decisions should be documented in `docs/data-model.md` and the relevant feature plan.

---

# 11. Health Data Integrity

Recorded health data must be treated as immutable historical information unless explicit editing behavior is defined.

Never silently modify source measurements.

Derived information must remain distinguishable from recorded information.

Examples:

```text
recorded measurement
derived statistic
generated interpretation
```

These concepts must not be conflated.

---

# 12. Provenance

Where required by the domain model, preserve the origin of data.

Examples:

```text
manual
device
vendor
import
document
derived
```

Do not label imported vendor data as locally collected data.

Do not fabricate provenance.

---

# 13. AI Rules

Do not introduce LLM functionality unless explicitly required by a specification.

When AI functionality is introduced:

- source health data remains authoritative
- deterministic calculations should be performed outside the LLM
- generated content must remain distinguishable from recorded facts
- AI output must not silently modify health records
- AI should reference underlying evidence where practical

Do not send health information to external AI services without an explicit architectural and privacy decision.

Local AI (e.g. self-hosted Ollama) is preferred for sensitive health analysis.

---

# 14. Privacy

Privacy is a core architectural requirement.

Do not add:

- advertising SDKs
- tracking pixels
- third-party behavioral analytics
- external telemetry
- unnecessary cloud dependencies

Do not transmit health data outside the configured Arogya deployment unless explicitly required and documented.

Never commit:

```text
passwords
API keys
tokens
private keys
database credentials
personal health data
```

Use environment variables for secrets.

Provide safe values/examples through:

```text
.env.example
```

---

# 15. Logging

Application logs must not expose health information.

Avoid logging:

- measurement values
- symptoms
- medication details
- medical document contents
- authorization credentials

Logs should focus on operational information only.

---

# 16. Testing

A feature is not complete without tests.

Tests should cover:

1. expected behavior
2. validation
3. important failure cases
4. persistence where applicable
5. relevant edge cases

Prefer behavior-oriented tests over implementation-detail tests.

Tests must remain deterministic.

Avoid tests that depend on external network services.

---

# 17. Definition of Done

A feature is complete only when:

- implementation matches the specification
- acceptance criteria are satisfied
- automated tests exist
- tests pass
- migrations are included where required
- code formatting/linting passes
- no secrets are committed
- documentation is updated where required
- no unrelated functionality was introduced

"Code generated successfully" is not a definition of done.

---

# 18. Database Changes

All schema changes must use migrations.

Do not rely on automatic table creation as the production schema-management strategy.

Database migrations must be reviewable and reversible where practical.

Do not modify existing historical migrations after they have been accepted unless explicitly instructed.

---

# 19. Error Handling

Errors should be:

- explicit
- predictable
- useful to the caller
- safe

Do not expose:

- stack traces
- database credentials
- SQL internals
- filesystem paths
- sensitive health information

through public API responses.

---

# 20. Validation

Validate input at system boundaries.

Health measurements should reject clearly invalid representations according to their specification.

Do not invent medically meaningful validation ranges without documenting the reasoning in the relevant specification.

Technical validation and medical interpretation are different concerns.

---

# 21. Dependencies

Before adding a dependency, ask:

1. Can the existing stack solve this?
2. Is the dependency actively maintained?
3. Does it introduce privacy implications?
4. Does it materially simplify the implementation?
5. Is it required by the specification?

Avoid dependencies for trivial functionality.

---

# 22. Code Quality

Prefer:

```text
clear > clever
explicit > magical
small > abstract
boring > unnecessarily sophisticated
```

Functions and modules should have clear responsibilities.

Avoid deeply nested control flow.

Avoid abstractions with only one hypothetical consumer.

Do not optimize before a measurable need exists.

---

# 23. Comments

Comments should explain:

- why a decision exists
- domain constraints
- non-obvious behavior
- security considerations

Do not add comments that merely restate obvious code.

---

# 24. Repository Hygiene

Do not commit:

```text
.env
IDE-specific temporary files
build artifacts
database dumps
medical documents
personal health exports
generated secrets
```

Update `.gitignore` where necessary.

Development fixtures must contain synthetic data only.

Never use real personal health information as committed test fixtures.

---

# 25. Self-Hosting

Self-hosting is a core requirement.

Features should not assume:

- AWS / Azure / GCP
- proprietary databases
- proprietary authentication
- managed queues
- external SaaS services

The primary deployment target is Docker Compose.

A clean environment should be able to start Arogya using:

```bash
docker compose up -d
```

---

# 26. Cross-Platform Development

Development should support:

- macOS
- Windows

Prefer Docker-based infrastructure to reduce host-specific setup differences.

Do not introduce shell-specific assumptions where avoidable.

---

# 27. Security

Treat health information as sensitive data.

Follow secure defaults:

- validate external input
- parameterize database queries
- prevent secret leakage
- restrict unnecessary network exposure
- use secure dependency versions
- avoid sensitive logging
- maintain clear trust boundaries

---

# 28. Agent Behavior

When asked to implement a specification:

### Do

- read the relevant files in `docs/` and `plans/`
- inspect existing code
- state assumptions when necessary
- implement the smallest compliant change
- run relevant tests
- report failures
- identify deviations from the specification
- mention migrations or configuration changes

### Do not

- redesign unrelated modules
- add speculative features
- silently change architecture
- introduce unnecessary dependencies
- weaken tests to make them pass
- remove validation without justification
- fabricate successful test results
- claim commands were executed when they were not
- modify unrelated files for cosmetic reasons

---

# 29. Handling Test Failures

When a test fails:

1. understand why it failed
2. determine whether the implementation or test violates the specification
3. fix the underlying issue
4. rerun the relevant tests

Do not simply modify assertions until tests pass.

Never delete failing tests merely to obtain a green build.

---

# 30. Refactoring

Refactoring is allowed when necessary to implement the current specification safely.

Large unrelated refactors require explicit approval.

If substantial technical debt is discovered, document it rather than automatically expanding the current task.

---

# 31. Decision Priority

When requirements conflict, use this priority:

```text
1. Explicit current user instruction
2. Current feature plan in plans/features/
3. Master plan in plans/app-build-plan.md
4. Architecture & domain documents in docs/
5. Product documentation in docs/product.md
6. AGENT.md
7. Existing implementation conventions
```

If a significant contradiction remains, request clarification.

---

# 32. Working Principle

The purpose of AI-assisted development in Arogya is not to maximize generated code.

The objective is to maximize:

```text
understanding
correctness
testability
maintainability
privacy
shipping velocity
```

while minimizing unnecessary complexity.

---

# 33. Final Rule

Before declaring a task complete, ask:

> Does the implementation satisfy the specification?

> Can the behavior be demonstrated through tests?

> Did this change introduce anything that was not actually required?

If the answer to the third question is yes, remove it unless there is a documented reason to keep it.
