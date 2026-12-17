# F001 — Record measurement

**Status:** Draft  
**Milestone:** Initial backend MVP  
**Related:** [Data model](../../docs/data-model.md), [Security](../../docs/security-and-privacy.md)

## Goal

As a user, I want to record glucose, weight, and blood pressure with their units and observation time so that my measurements become durable health history.

## Scope

Create one manually entered measurement per request. No editing, imports, automatic conversion, derived statistics, or medical interpretation.

## API

`POST /api/v1/measurements`

| Field | Contract |
| --- | --- |
| `metric_type` | Required: `glucose`, `weight`, or `blood_pressure` |
| `observed_at` | Required ISO 8601 timestamp with UTC offset or `Z` |
| `source` | Optional; defaults to `manual`; only `manual` accepted |
| `value` | Required for glucose/weight; decimal string |
| `systolic`, `diastolic` | Required for blood pressure; decimal strings |
| `unit` | Glucose: `mg/dL` or `mmol/L`; weight: `kg` or `lb`; blood pressure: `mmHg` |
| `context` | Optional for glucose: `fasting`, `before_meal`, `after_meal`, `random`, or null |

Example synthetic request:

```json
{
  "metric_type": "glucose",
  "value": "100.25",
  "unit": "mg/dL",
  "observed_at": "2026-09-29T07:30:00+02:00",
  "context": "fasting"
}
```

Return HTTP 201 after a successful commit. The response contains the accepted fields, a server-generated UUID `id`, `source`, and server-generated timezone-aware `created_at`. Omitted glucose context is returned as null. Fields belonging to another metric are absent.

## Validation and persistence

- Reject unknown fields, unsupported types/units/sources, missing fields, and fields belonging to another metric with HTTP 422.
- Decimal strings must represent finite numbers using ordinary decimal notation. Reject booleans, JSON numbers, exponent notation, NaN, and infinity.
- Proposed storage is `NUMERIC(18,6)`: accept at most 12 integer digits and 6 fractional digits; reject excess precision or magnitude rather than rounding. Return decimal strings without changing their numeric value.
- Do not impose clinical ranges or infer that a value is impossible because it is unusual. No systolic/diastolic relationship rule is introduced.
- Reject naive timestamps. UTC normalization is permitted if the instant remains unchanged; original offset retention is not required.
- Preserve supplied units and context. Never infer context or convert units.
- Store values in explicit numeric fields, with metric type, source, observation time, and creation time. Blood pressure components remain separately queryable.
- Add an Alembic migration. A failed operation must leave no partial record.
- Identical requests create separate observations; deduplication is outside scope.

## Acceptance criteria and tests

1. Each supported metric and unit creates a record with HTTP 201 and a UUID.
2. Decimal values survive database round trips without rounding or conversion.
3. Blood pressure stores and returns both components independently.
4. Backdated observations preserve `observed_at` independently of `created_at`.
5. Equivalent timestamps with different offsets represent the same instant after storage.
6. Unsupported units, malformed decimals, excess precision, unknown fields, and naive timestamps return HTTP 422 without writing a record.
7. Optional glucose context and default manual provenance behave as documented.
8. Records survive application restart; database failures produce safe errors and no partial writes.
9. Logs and validation responses do not echo health payloads.
