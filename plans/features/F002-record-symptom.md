# F002 — Record symptom

**Status:** Draft  
**Milestone:** Initial backend MVP  
**Related:** [Data model](../../docs/data-model.md), [Security](../../docs/security-and-privacy.md)

## Goal

As a user, I want to record a symptom and its intensity at a particular time so that subjective experiences appear alongside my measurements.

## Scope

Create one symptom observation. No fixed medical vocabulary, duration tracking, tags, diagnosis, editing, or reminders.

## API

`POST /api/v1/symptoms`

| Field | Contract |
| --- | --- |
| `name` | Required nonblank string; at most 200 characters |
| `severity` | Required JSON integer from 1 through 5; booleans and numeric strings rejected |
| `observed_at` | Required ISO 8601 timestamp with UTC offset or `Z` |
| `note` | Optional string of at most 2,000 characters, or null |

The proposed text limits are technical storage/input limits, not medical rules. Preserve accepted text exactly; whitespace-only names are invalid.

Severity means: 1 minimal, 2 mild, 3 moderate, 4 significant, 5 severe. It describes user-reported intensity.

Example synthetic request:

```json
{
  "name": "tiredness",
  "severity": 3,
  "observed_at": "2026-09-29T18:20:00+02:00",
  "note": "Synthetic example for testing."
}
```

Return HTTP 201 after commit with `id`, `name`, `severity`, `observed_at`, `note`, and `created_at`. `id` is a server-generated UUID; `created_at` is server-generated and timezone-aware. An omitted note is returned as null.

## Validation and persistence

Reject unknown fields, blank names, excessive text lengths, severity outside the integer scale, and missing/naive timestamps with HTTP 422. Do not echo health text in errors.

Persist explicit symptom fields in PostgreSQL using an Alembic migration. Preserve the observation instant and keep creation time separate. A failed request must not leave a partial record. Repeated submissions are separate observations.

## Acceptance criteria and tests

1. A user-defined symptom name and each severity value from 1 to 5 are accepted.
2. Omitted, null, and empty-string notes are handled as documented and remain distinguishable.
3. Accepted Unicode names and notes round-trip unchanged.
4. Backdated timezone-aware observations retain their instant independently of creation time.
5. Missing fields, blank names, overlength text, invalid severity types/values, unknown fields, and naive timestamps return HTTP 422 without persistence.
6. Committed records survive application restart.
7. Database failures produce safe errors and no partial writes; logs do not contain names or notes.
