# F011 — Server preferences

One profile per single-user deployment. GET and PUT /api/v1/settings read and replace the profile.
Require language (en), clock (12 or 24 as strings), time_zone (null for automatic or an IANA zone),
weight (kg or lb), glucose (mg/dL or mmol/L) and blood_pressure (mmHg).
Default to English, 24-hour time, automatic zone, kg, mg/dL and mmHg.
Reject invalid or extra fields with 422. Save only after explicit confirmation and show errors with retry.

Load preferences from the server at startup. Automatic uses each device's zone. Apply the clock and
zone to timestamps, timeline day grouping and new observation entry. Preserve UTC instants, reject
nonexistent wall times and disambiguate repeated times. Default units only for new entries, with
per-entry overrides. Keep historical values, units and dashboard groups unchanged.

Verify persistence, validation, time changes across midnight and daylight saving, recording defaults,
failure recovery and narrow layouts. This feature inherits the trusted local deployment boundary.
