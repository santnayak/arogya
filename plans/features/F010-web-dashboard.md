# F010 — Simple health dashboard

**Status:** Draft  
**Milestone:** Web client  
**Depends on:** F001, F002, F003; planned React/Vite web foundation  
**Related:** [Product](../../docs/product.md), [Data model](../../docs/data-model.md), [Security](../../docs/security-and-privacy.md)

## Goal

As a user, I want an aggregate view of my recorded measurements and symptoms so that I can quickly understand my recent health history.

The user explicitly adds this dashboard to the web milestone. The product document's exclusion of dashboards from the initial backend MVP remains applicable to that earlier milestone.

## Scope

A responsive React and TypeScript dashboard built with Vite, using compact summary cards and a symptom summary table. Calculations are deterministic and performed by the backend across all records in the selected interval, independently of timeline pagination.

No charts, clinical thresholds, diagnoses, correlations, AI explanations, medication adherence, exports, or comparisons with previous periods.

## Time range

- Offer **Last 7 days** and **Last 30 days**, defaulting to 7 days.
- Capture one current instant when loading or refreshing. Subtract exactly 7 or 30 times 24 hours for the start; these are rolling intervals rather than local calendar-day ranges.
- Send explicit timezone-aware `from` and `to` timestamps. Include observations at `from` and exclude observations at `to`.
- Base inclusion on `observed_at`, not `created_at`. Future observations beyond the interval are excluded.
- Show the selected interval in the user's local time, with the timezone indicated.

## Measurement cards

For glucose, weight, and blood pressure, show:

- Number of observations.
- Latest observation, with its unit and observation time.
- Arithmetic mean, minimum, and maximum.

Keep each metric and unit in a separate group. Do not combine `mg/dL` with `mmol/L`, or `kg` with `lb`, and do not convert units. Blood-pressure summaries contain separate statistics for systolic and diastolic; never calculate on a formatted `120/80` string.

Glucose summaries include all recorded contexts and are labeled **All contexts**. Context filtering is outside scope.

Latest means greatest `observed_at`, then greatest `created_at`, then greatest UUID for ties. All numeric calculations use decimals. Means are rounded to 6 fractional digits using round-half-up for API output; minimums, maximums, and latest values retain their numeric value. The UI may round displayed values to 2 fractional digits, labeled as rounded, while retaining the API precision for accessible detail.

## Symptom summary

Show the total number of symptom observations and a table with one row per exact stored symptom name containing:

- Symptom name.
- Observation count.
- Latest observation time and its severity.

Preserve names and do not merge spelling, whitespace, or case variants. Sort rows by count descending, then name ascending using deterministic code-point ordering. Apply the same timestamp and UUID tie-breakers when finding the latest observation.

These counts represent recorded observations, not distinct illness episodes or symptom duration. Label the table accordingly. Severity retains the existing 1–5 user-reported scale.

## API

`GET /api/v1/dashboard?from=<timestamp>&to=<timestamp>`

Both query parameters are required. Reject naive/malformed timestamps, `from >= to`, and unknown parameters with HTTP 422 using safe validation responses. No new persistence tables or migrations are required.

Return HTTP 200 with an explicit response schema:

```json
{
  "from": "2026-09-22T12:00:00Z",
  "to": "2026-09-29T12:00:00Z",
  "measurement_count": 1,
  "symptom_count": 1,
  "measurements": [
    {
      "metric_type": "glucose",
      "unit": "mg/dL",
      "count": 1,
      "latest": {
        "id": "00000000-0000-4000-8000-000000000001",
        "observed_at": "2026-09-29T07:00:00Z",
        "value": "100.250000"
      },
      "statistics": {
        "value": {"mean": "100.250000", "min": "100.250000", "max": "100.250000"}
      }
    }
  ],
  "symptoms": [
    {
      "name": "tiredness",
      "count": 1,
      "latest": {"observed_at": "2026-09-29T08:00:00Z", "severity": 3}
    }
  ]
}
```

For blood pressure, `latest` contains `systolic` and `diastolic` instead of `value`; `statistics` contains separate `systolic` and `diastolic` entries instead of `value`. All measurement numbers are decimal strings. Sort measurement groups by `metric_type` and then `unit` ascending. Counts sum across all groups. Omit groups with no observations; an empty interval returns zero counts and empty arrays.

Compute the response from a consistent database snapshot so counts, groups, and latest values agree even during concurrent writes. Return recorded facts and clearly labeled derived statistics without modifying source records.

## Interaction and states

- Provide Dashboard and Timeline navigation, plus links to record a measurement or symptom.
- Show loading, empty, and safe error states with a retry action.
- Allow switching ranges and refreshing. Ignore stale responses after a range change.
- Refresh the dashboard when revisiting after a successful record creation or deletion; do not retain stale summaries indefinitely.
- Empty metrics display **No observations in this period**, never a zero measurement or invented average.
- Keep cards readable on phones and use accessible labels, keyboard navigation, and semantic tables.
- Do not store health data in browser persistent storage or send it to external analytics services.

## Acceptance criteria and tests

1. The dashboard defaults to a rolling 7-day interval and can switch to 30 days.
2. Synthetic datasets produce correct counts, latest values, means, minima, and maxima for every supported metric and unit.
3. Different units remain separate; blood-pressure components are calculated independently.
4. More than 200 observations are fully aggregated rather than truncated to a timeline page.
5. Interval boundaries, backdated records, future records, and equivalent instants with different offsets behave as specified.
6. Decimal means use the specified rounding, including negative and halfway cases; original data remains unchanged.
7. Symptom counts preserve exact names, with deterministic ordering and latest-severity selection.
8. Empty intervals have no fabricated values; a single observation has equal mean, minimum, and maximum.
9. Creation and deletion update the next refreshed summary; counts and values remain internally consistent during concurrent writes.
10. Invalid queries return safe HTTP 422 responses without exposing submitted health content.
11. Component tests cover range switching, loading, empty states, errors/retry, stale-response handling, and navigation.
12. A browser test against the backend records synthetic data, verifies its summary, deletes it, and verifies the refreshed dashboard.
