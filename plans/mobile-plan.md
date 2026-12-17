# Arogya mobile roadmap for iOS and Android

**Status** — Future development proposal. Each phase needs a feature specification and acceptance tests before implementation.

Build a shared React Native app with Expo and TypeScript in `mobile/` for daily recording and connected devices. Keep the web dashboard available for desktop use. Both clients use the same self-hosted FastAPI service under `/api/v1/`, with PostgreSQL as the authoritative record.

## Proposed priority

Secure phone access comes first, followed by the native app, RENPHO weight capture, Apple Health and Health Connect, then further PWA enhancements. This would bring native work forward from milestone 6 of the [master plan](app-build-plan.md) and change the [PWA-first sequence](pwa-plan.md). Reconcile the roadmaps before scheduling implementation. The initial mobile release uses online health operations. Offline storage and synchronization need a separate privacy and conflict-handling specification.

## Phase 1 — Secure access and mobile foundation

- Specify and implement authentication, session expiry, logout and trusted HTTPS for the self-hosted server. Keep PostgreSQL private and reject unauthenticated health requests.
- Let users configure their server address. Define the mobile session contract and evaluate Expo SecureStore for credentials. Clear session state and sensitive views on logout.
- Set up Expo Router and native Calm Health components. Reuse colors, typography, API types and platform-independent validation where practical. Use native development builds for Bluetooth and health modules.

Verify sign-in, expiry, logout, untrusted certificates and server outages on iOS and Android with synthetic accounts. Keep credentials and health data out of logs.

## Phase 2 — Core health workflows

- Implement Overview, Timeline and a central Record action using the [existing feature specifications](features/README.md).
- Support glucose, weight, blood pressure and symptoms, plus timeline deletion with confirmation. Preserve decimal precision, units, timestamps and provenance.
- Show 7-day and 30-day summaries. Handle loading, empty and failed requests. Confirm saves only after the server accepts them.

Verify that synthetic records created on either phone appear on the web dashboard and that deletion refreshes both clients on their next fetch. Test keyboard interaction, large text, screen readers and narrow layouts.

## Phase 3 — RENPHO Bluetooth weight capture

1. Identify the exact scale model and firmware. Verify its Bluetooth Low Energy protocol and whether direct local reading works without a vendor account. Evaluate `react-native-ble-plx` on both platforms.
2. Add device discovery and selection with explicit permission. Let the user start a reading, step on the scale, review a stable weight and unit, then confirm the save.
3. Specify device provenance, observation time and duplicate prevention in the API and [data model](../docs/data-model.md) before saving device readings. Keep manual entry available.

Test against the physical scale on both platforms. Cover denied permissions, disconnects, unstable readings, repeated packets, cancellation and uncertain save outcomes. Limit this phase to weight. Body composition and vendor-derived estimates require separate specifications.

## Phase 4 — Optional health integrations

Evaluate Apple HealthKit on iOS and Health Connect on Android. Specify opt-in permissions per data type, import and export direction, source attribution, revocation and duplicate handling before enabling synchronization. Test a weight arriving through both Bluetooth and a health platform. Verify that revoking access stops synchronization.

## Phase 5 — Distribution

Use TestFlight and Android internal testing for device trials. Record tested OS versions, phone models, scale firmware and known limitations. Verify upgrades, recovery, permission disclosures and [privacy requirements](../docs/security-and-privacy.md) before production distribution.
