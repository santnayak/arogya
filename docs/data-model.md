# Arogya — Data Model

**Status:** Draft  
**Document:** `docs/data-model.md`  
**Related:** `docs/product.md`, `docs/architecture.md`

---

# 1. Purpose

This document defines the initial domain and persistence model for Arogya.

The model should support longitudinal health information while remaining:

- explicit
- queryable
- extensible
- understandable
- strongly validated

Do not create abstractions merely to support hypothetical future health-event types.

---

# 2. Core Concept

Arogya records health information that occurs over time.

Conceptually these records form:

```text
Health Timeline
│
├── Measurement
├── Symptom
├── Medication Event      [future]
├── Illness               [future]
├── Diagnosis             [future]
├── Document              [future]
└── Note                  [future]
```

`HealthEvent` is currently a conceptual abstraction.

It does not require a single database table containing every event type.

---

# 3. Initial Entities

The initial milestone contains:

```text
Measurement
Symptom
```

The timeline combines these entities chronologically.

---

# 4. Measurement

A Measurement represents quantitative health information observed at a particular time.

Initial supported measurement types:

```text
glucose
weight
blood_pressure
```

Conceptual fields:

```text
Measurement

id
metric_type
observed_at
source
created_at
```

Metric-specific values depend on the measurement type.

---

# 5. Scalar Measurements

Glucose and weight are scalar measurements.

Example:

```text
metric_type: glucose
value: 142
unit: mg/dL
```

Example:

```text
metric_type: weight
value: 91.2
unit: kg
```

Scalar measurements require:

```text
value
unit
```

---

# 6. Blood Pressure

Blood pressure is not a single scalar measurement.

It contains at minimum:

```text
systolic
diastolic
unit
```

Example:

```text
metric_type: blood_pressure

systolic: 128
diastolic: 82
unit: mmHg
```

Do not encode blood pressure as:

```text
"128/82"
```

inside a single string.

Values must remain independently queryable.

---

# 7. Measurement Source

Measurements should record their source.

Initial source:

```text
manual
```

Future examples may include:

```text
device
import
Samsung Health
Health Connect
RENPHO
document
derived
```

Do not implement future source integrations merely because these values are documented.

---

# 8. Context

Some measurements may contain optional context.

Example glucose contexts:

```text
fasting
before_meal
after_meal
random
```

Context must remain optional unless required by the metric specification.

Do not infer context automatically.

---

# 9. Symptom

A Symptom represents a subjective health experience.

Conceptual model:

```text
Symptom

id
name
severity
observed_at
note
created_at
```

Initial symptom names are user-provided rather than restricted to a fixed medical vocabulary.

Examples:

```text
tiredness
foot pain
headache
cold
cough
```

---

# 10. Symptom Severity

Initial severity uses an integer scale:

```text
1 = minimal
2 = mild
3 = moderate
4 = significant
5 = severe
```

Severity must be between:

```text
1..5
```

The scale represents user-reported intensity.

It is not a medical diagnosis.

---

# 11. Notes

Symptoms may contain an optional short textual note.

Example:

```text
name: foot pain
severity: 2
note: "Started after walking in the afternoon."
```

Notes are health data and should be treated as sensitive.

---

# 12. Identifiers

Externally visible records should use UUID identifiers.

Example:

```text
019...
```

Database implementation details may determine the exact UUID version.

Identifiers must not encode health information.

---

# 13. Timestamps

Health records require at least two timestamp concepts.

## observed_at

When the health event occurred or was observed.

## created_at

When Arogya stored the record.

These values are not equivalent.

Example:

```text
observed_at:
2026-09-29 07:30

created_at:
2026-09-29 09:15
```

A user may record something after it occurred.

---

# 14. Timezones

`observed_at` must accept timezone-aware timestamps.

Arogya must not silently discard timezone information.

Internally PostgreSQL may normalize timestamps appropriately while API representations retain unambiguous timezone semantics.

---

# 15. Timeline

The timeline is a read model combining supported health-event types.

Example:

```text
07:12  Measurement   glucose         142 mg/dL
08:05  Measurement   blood_pressure  128/82 mmHg
18:20  Symptom       tiredness       severity 3
21:10  Symptom       foot pain       severity 2
```

Timeline records should contain enough information for clients to determine the event type.

Example conceptual response:

```json
{
  "event_type": "symptom",
  "id": "...",
  "observed_at": "...",
  "data": {}
}
```

Exact API representation belongs in the relevant feature specification.

---

# 16. Ordering

Timeline events should primarily be ordered by:

```text
observed_at DESC
```

Most recent health events therefore appear first.

Stable secondary ordering should be used where timestamps are identical.

---

# 17. Validation

Technical validation must be separated from medical interpretation.

Valid technical checks include:

```text
severity between 1 and 5
required value exists
supported unit
valid timestamp
systolic and diastolic are numeric
```

Avoid arbitrary medical assumptions unless explicitly specified.

For example, rejecting a measurement because it appears medically unusual may destroy exactly the anomalous information the user needs to preserve.

---

# 18. Units

Units must be explicit.

Examples:

```text
glucose:
mg/dL
mmol/L

weight:
kg
lb

blood_pressure:
mmHg
```

Do not silently convert incoming measurements without an explicit conversion rule.

Store enough information to know the unit of the original recorded measurement.

---

# 19. Precision

Do not use floating-point representations where avoidable for persisted health measurements.

Use appropriate decimal/numeric database representations.

Precision requirements should be defined per metric where necessary.

---

# 20. Editing

Health information represents historical observations.

The initial implementation should favor:

```text
create
read
delete
```

Editing behavior should not be introduced until explicitly specified.

Future audit-history requirements may change this.

---

# 21. Deletion

Deleting a health record must be explicit.

A deletion operation must target a specific record.

Bulk deletion is outside the initial scope.

Future audit or soft-delete requirements must be specified separately.

---

# 22. Future Entities

Future entities may include:

```text
Medication
MedicationSchedule
MedicationEvent

Routine
ScheduledAction

Illness

Diagnosis

Document
DocumentExtraction

Note

Device
ImportSource
```

These are not part of the initial data model implementation.

Do not create empty tables for them.

---

# 23. Documents

Future document modeling should distinguish:

```text
Original document
Document metadata
Extracted structured information
Generated interpretation
```

These must not become interchangeable.

---

# 24. Derived Data

Future derived data may include:

```text
averages
trends
adherence
correlations
aggregates
```

Derived values should remain distinguishable from original observations.

Where practical, derived information should be reproducible from source records.

---

# 25. AI-Generated Data

AI-generated interpretations must never overwrite source health information.

Future AI data should contain provenance indicating:

```text
generated
model
generation timestamp
source records
```

Exact implementation will be specified when AI functionality is introduced.

---

# 26. Initial Relationship Model

Initial conceptual structure:

```text
                 Timeline
                    ▲
                    │
          ┌─────────┴─────────┐
          │                   │
    Measurement            Symptom
          │                   │
    ┌─────┼─────┐             │
    │     │     │             │
 glucose weight BP         severity
```

No additional entity hierarchy is required for the initial milestone.

---

# 27. Data Model Rule

Prefer explicit domain models over generic JSON storage.

JSON fields may be used for genuinely flexible metadata, but they must not become a substitute for modeling known core health concepts.

If information is:

- important
- commonly queried
- validated
- fundamental to the domain

it should generally have an explicit schema.
## Server preferences

The single-user deployment has one settings row (id 1). Its clock, optional IANA time zone,
language and unit defaults are independent of observations. A null zone follows the device.
Changing settings never updates stored measurements, units or timestamps. See [F011](../plans/features/F011-settings.md).
