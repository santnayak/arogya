# F003 — Health timeline

**Status:** Draft  
**Milestone:** Initial backend MVP  
**Depends on:** F001, F002

## Goal

As a user, I want to retrieve measurements and symptoms in a single chronological history so that I can see what happened over time.

## Scope

Read persisted measurement and symptom events through one API. No dashboard, charts, aggregation, search, or generated interpretation.

## API

`GET /api/v1/timeline`

| Query parameter | Contract |
| --- | --- |
| `limit` | Integer, default 50; allowed range 1–200 |
| `offset` | Integer, default 0; must be nonnegative |

Return HTTP 200 with:

```json
{
  "items": [
    {
      "event_type": "symptom",
      "id": "00000000-0000-4000-8000-000000000001",
      "observed_at": "2026-09-29T16:20:00Z",
      "created_at": "2026-09-29T16:25:00Z",
      "data": {
        "name": "tiredness",
        "severity": 3,
        "note": null
      }
    }
  ],
  "limit": 50,
  "offset": 0
}
```

Measurement `data` contains `metric_type`, `source`, `unit`, and the metric-specific fields defined by F001, including glucose `context`. Decimal values remain strings. Symptom `data` contains `name`, `severity`, and `note`. Common metadata appears only in the event envelope.

## Ordering and pagination

- Combine both entity types before applying pagination.
- Order by `observed_at DESC`, then `created_at DESC`, then `event_type ASC`, then UUID `id ASC`. Compare timestamps by instant; UUID ordering uses its canonical value.
- An empty database or an offset beyond the end returns an empty `items` array with HTTP 200.
- Invalid or unknown query parameters return HTTP 422.
- Each persisted event occurs exactly once in an unmodified dataset traversed by consecutive pages.
- Offset pagination does not guarantee a consistent snapshot across separate requests while records are being created or deleted. Cursor/snapshot pagination is outside this milestone.

## Acceptance criteria and tests

1. A mixed set of glucose, weight, blood-pressure, and symptom records appears in one response.
2. Ordering follows observation time even when creation times differ.
3. Equal observation times use all specified tie-breakers consistently.
4. Equivalent instants expressed with different offsets sort correctly.
5. Metric units, decimal precision, provenance, symptom severity, and notes match persisted data.
6. Pagination applies to the combined sequence, with no gaps or duplicates in an unchanged dataset.
7. Empty and beyond-end requests return an empty list.
8. Invalid limits, negative offsets, and unknown query parameters return HTTP 422.
9. Reading does not modify source records or expose internal persistence fields.
