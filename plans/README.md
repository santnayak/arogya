# Arogya Implementation Plans & Feature Specs

This directory contains implementation plans, technical specifications, and development roadmaps intended for **AI coding agents** and developers building Arogya.

Human-readable product vision, architectural principles, and domain models are located in [`docs/`](../docs/README.md).

---

## Directory Structure

```text
plans/
├── app-build-plan.md        # Master implementation plan and phase-by-phase roadmap
├── pwa-plan.md              # Detailed PWA-first delivery plan
├── mobile-plan.md           # Future React Native and Expo roadmap
├── features/                # Individual feature specifications (F001 - F010+)
│   ├── README.md            # Feature index and backend/frontend implementation order
│   ├── F001-record-measurement.md
│   ├── F002-record-symptom.md
│   ├── F003-health-timeline.md
│   ├── F004-delete-health-record.md
│   ├── F005-local-development.md
│   └── F010-web-dashboard.md
└── README.md                # This file
```

---

## Active Plans

1. **[Master Application Build Plan](app-build-plan.md)**:
   The complete engineering roadmap from local Docker Compose unification (Milestone 1) and PWA delivery (Milestone 2) through authentication, domain expansion (medications, vitals), data sovereignty (export/import), and native mobile apps.

2. **[PWA Delivery Plan](pwa-plan.md)**:
   Specific 3-stage delivery plan for an installable Progressive Web App with privacy-preserving offline behavior and secure phone access.

3. **[Feature Specifications](features/README.md)**:
   Individual feature contracts and acceptance criteria for all backend and web features.

---

## Future development

[Mobile roadmap for iOS and Android](mobile-plan.md) covers secure access, React Native with Expo, RENPHO Bluetooth weight capture, health integrations and distribution.

---

## Agent Operating Rules

All agent actions in this repository must comply with [AGENT.md](../AGENT.md):
- **Do not invent unrequested abstractions**: Implement only what the target feature specification requires.
- **Spec-Driven**: Ensure the feature specification in `plans/features/` is aligned before generating code.
- **Zero Privacy Leaks**: Health data must never appear in logs, query traces, unencrypted local browser storage, or external cloud services.
- **Test-Driven**: Every feature must include automated tests in `tests/` and pass before declaration of done.
