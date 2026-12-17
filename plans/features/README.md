# Feature specifications

These specifications cover the initial backend milestone and draft features for the next web milestone. They describe proposed contracts; they do not indicate implemented functionality.

Read the [product](../../docs/product.md), [architecture](../../docs/architecture.md), [data model](../../docs/data-model.md), and [security](../../docs/security-and-privacy.md) documents first.

| ID | Feature | Dependencies |
| --- | --- | --- |
| F001 | [Record measurement](F001-record-measurement.md) | F005 for local integration testing |
| F002 | [Record symptom](F002-record-symptom.md) | F005 for local integration testing |
| F003 | [Health timeline](F003-health-timeline.md) | F001, F002 |
| F004 | [Delete health record](F004-delete-health-record.md) | F001, F002, F003 |
| F005 | [Local development](F005-local-development.md) | None |
| F010 | [Simple web dashboard](F010-web-dashboard.md) | F001, F002, F003; planned web foundation |

Backend implementation order: F005, F001, F002, F003, F004.

The next milestone uses React, TypeScript, and Vite for recording measurements and symptoms, viewing the timeline, deleting records, and the F010 aggregate dashboard. F006–F009 are reserved for the web features proposed in planning; their specifications have not yet been written.

All features use synthetic test data, explicit API schemas, PostgreSQL persistence, and Alembic migrations where needed. Health payloads must not appear in logs or error responses. Validation errors return HTTP 422 with field paths and safe messages, without echoing submitted values. Unexpected failures return HTTP 500 with a generic message and no internal details.

Initial operation is restricted to trusted local development. Authentication, public deployment, mobile interfaces, exports, integrations, and AI remain outside scope. The dashboard is explicitly included in the web milestone at the user’s request; it remains outside the original backend MVP.

Concrete limits and API shapes below are draft design decisions introduced here, rather than requirements already settled by the product document.

## PWA-first delivery direction

The next delivery direction is an installable PWA, followed later by native mobile clients. See the [draft PWA plan](../pwa-plan.md) and [app build plan](../app-build-plan.md) for staged scope, privacy-preserving offline behavior, secure phone deployment and acceptance gates. This plan does not authorize implementation or replace individual feature specifications.

[Settings and server preferences](F011-settings.md)
