# Arogya — PWA-first delivery plan

**Status:** Draft for review; implementation is not part of this document change  
**Direction:** Installable PWA first, native mobile clients later  
**Related:** [Product](../docs/product.md), [Architecture](../docs/architecture.md), [Security](../docs/security-and-privacy.md), [Dashboard](features/F010-web-dashboard.md)

## Goal

Deliver Arogya as an installable, responsive application on phones and desktops using the existing React/TypeScript/Vite client and FastAPI API. Keep PostgreSQL authoritative and preserve the private, self-hosted deployment model. Later, add native mobile clients against the same versioned API.

The proposed first release supports recording glucose, weight, blood pressure and symptoms, viewing the timeline, deleting records and using the aggregate dashboard. PWA packaging does not add health features.

## Current baseline

- The web client already implements the core observation flows and dashboard.
- The slate/indigo theme provides the visual foundation.
- `web/index.html` has a viewport tag but still has an old green theme-color value.
- There is no manifest, service worker or install flow.
- `web/nginx.conf` serves the built client and proxies `/api/` to FastAPI, but the main Compose configuration currently starts only the API and PostgreSQL.
- The existing deployment has no authentication and binds the API to loopback. It is a local development environment, not a phone-accessible production deployment.
- The dashboard specification prohibits persistent browser storage of health data. The proposed first PWA release preserves that restriction.

## Proposed first-release boundary

| Included | Deferred |
| --- | --- |
| Home-screen installation and standalone launch | Native App Store / Play Store distribution |
| Responsive core health flows | New measurements or health integrations |
| Local icons and slate/indigo launch styling | Push notifications and reminders |
| Offline launch of a static shell with a clear connection message | Offline health-data reading, drafts and queued writes |
| Controlled application updates | Background synchronization |
| HTTPS self-hosting instructions and authenticated access before phone rollout | Cloud services, analytics and AI |

**Recommended default:** Installable PWA with online health operations. Offline mode shows an informative shell; it does not persist records on the device. This is a proposal for the initial release, not a permanent rejection of offline recording.

## Stage 1 — Installable web application

Create a small feature specification before implementation, covering:

1. A same-origin web app manifest with stable `id`, `name`, `short_name`, `start_url`, `scope`, `display: standalone`, background and theme colors.
2. Local 192px and 512px icons, a maskable icon and an Apple touch icon. Use Arogya branding with the indigo/purple palette. Do not load fonts or assets from external providers.
3. Manifest and icon links in the HTML entry point; update the stale green theme color.
4. Installation guidance appropriate to the browser. Show a custom install action only when the browser exposes a supported install event; otherwise offer platform instructions. Hide redundant guidance in standalone mode.
5. Continued normal browser use when installation is unavailable or declined.
6. Phone layouts with comfortable touch targets, visible keyboard focus, safe-area padding and forms usable with the on-screen keyboard. Avoid hover-only access to precise measurement values on touch devices.

Use the existing client and build pipeline. Evaluate build-time PWA tooling only when implementing service-worker asset generation; document why any dependency is needed. Do not introduce a second frontend or a generic cross-platform UI framework.

**Exit criteria:** The production build installs and launches on supported Android and iOS devices; desktop browser use remains functional; branding matches the new theme; all current health flows remain available.

## Stage 2 — Privacy-preserving offline shell and updates

Define an explicit service-worker policy:

| Request or data | Policy |
| --- | --- |
| Versioned app JS/CSS, local icons and static shell | Precache an explicit build-generated allowlist |
| App navigation | Network first, with cached static shell as fallback |
| `/api/`, `/health`, authentication routes and their responses | Network only; never write to Cache Storage |
| POST, DELETE and other mutations | Network only; never queue, replay or report success before server confirmation |
| Unknown paths, third-party resources and arbitrary responses | No runtime caching |
| Measurement values, symptoms, notes, credentials and form drafts | No IndexedDB, localStorage or persistent client store |

Apply `Cache-Control: no-store` to sensitive API/auth responses at the server or reverse proxy as well as avoiding service-worker caching. Static shell caching must contain no personalized server output. Preserve the current strict same-origin security policy and review only the directives required for the manifest and worker.

Offline UX must say that connection to the Arogya server is needed to view or save observations. Distinguish server errors from an offline device; browser connectivity signals are hints, while request failures remain authoritative. Hide previously loaded health content when entering the offline screen, retaining no persistent copy. Keep entered fields in memory during a transient failure while the page remains open, with an explicit unsaved state; reloading or closing discards them. Require a deliberate retry and never retry mutations automatically.

Stage updates in a waiting worker. Offer “Update available” with a user-controlled reload. Warn before discarding an unsaved form; do not force reloads during entry. Keep the running version's assets available until its pages close, and remove obsolete Arogya caches without clearing unrelated origin storage. Test interrupted updates and an operational rollback/recovery procedure.

Do not register the production worker in normal Vite development. Test the worker against a production build. Offline launch requires an earlier successful load and is best effort: browsers may evict cached assets.

**Exit criteria:** Offline launch is informative, no fabricated or cached health values appear, storage inspections find only allowed static assets, failed writes remain visibly unsaved, and updates preserve active entry until the user agrees to reload.

## Stage 3 — Secure self-hosted phone access

Before enabling access beyond the trusted development machine:

- Write and implement a separate authentication/security specification, including session handling, authenticated API access, logout cleanup, cookie/CSRF protections where applicable, and safe errors. No multi-user product expansion is implied.
- Add the web service to Docker Compose and expose a single web origin with `/api/` proxying internally. Keep PostgreSQL private and avoid a separately public API port in the deployed configuration.
- Document HTTPS with certificates trusted by target phones, deployment configuration, upgrades and recovery. Keep localhost development working independently.
- Keep infrastructure logs free of health payloads, cookies and credentials.
- Test the actual phone-to-server connection, including failed authentication, server downtime and certificate trust.

Service workers and promoted PWA installation require a secure context. Desktop `localhost` development qualifies, but a phone opening an HTTP LAN address does not inherit that exception. On a phone, `localhost` refers to the phone itself, not the development computer. Merely changing Vite to listen on all interfaces does not produce a secure PWA deployment.

**Exit criteria:** An authenticated user can install and use the app over trusted HTTPS on their own phone without exposing the database or unauthenticated health endpoints.

## Stage 4 — Release verification

Use synthetic health data only.

Automate manifest/icon checks, offline/reconnect behavior, API-cache exclusion, failed mutation behavior, update handling, and regression checks for creation, timeline, deletion and summaries. Run browser tests against the built application with a real service worker and test backend; component mocks alone do not verify caching.

Manually test installation and standalone launch on real iOS/Safari and Android/Chrome devices. Desktop Chromium, Safari and Firefox must retain normal web functionality; document installation differences rather than claiming identical support. Verify narrow layouts, keyboard interaction, large text, screen-reader labels and accessible contrast.

Test first launch with no cache, previously installed launch offline, browser cache eviction, expired sessions, server outages and a second deployment while a form is open. Record tested OS/browser versions in the release checklist. Do not make an obsolete audit score the sole acceptance gate.

## Stage 5 — Native mobile clients

After the PWA is usable and its limitations are demonstrated, specify the first native milestone. React Native with Expo remains the existing architectural direction, subject to review at that point.

- Keep FastAPI, API schemas, deterministic calculations and PostgreSQL as the shared backend.
- Implement native screens for the proven workflows; retain the PWA as a supported client.
- Reuse design tokens and suitable framework-independent validation/types only when both clients need them. React DOM/CSS screens and service workers do not transfer directly to React Native.
- Define native authentication, secure credential storage, API-origin configuration and deep links before implementation.
- Add health-platform integrations, background tasks, notifications or local storage only through separate specifications with explicit privacy and provenance decisions.

Users retain their server records when changing clients. This plan requires no data migration, new database tables or new API endpoints for PWA packaging itself.

## Decisions to settle in feature specifications

1. Confirm online health operations with an offline shell for the first release.
2. Choose the authentication model and intended phone-accessible hosting environment.
3. Define supported OS/browser versions and installation instructions.
4. Choose build-time worker tooling based on asset versioning and update requirements.

If offline recording is requested later, first revise the privacy requirements deliberately and specify local data protection, retention/deletion, duplicate prevention, synchronization and conflict handling. Do not slip persistent health storage into PWA packaging.

## References

Platform behavior should be checked again during implementation:

- [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) — manifest, secure contexts and browser-dependent installation.
- [MDN: Using service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) — scope, lifecycle and updates.
- [MDN: PWA caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) — explicit caching strategies and lifecycle.

The proposed restriction on caching health information comes from Arogya's own privacy and dashboard specifications, not from a general PWA platform requirement.
