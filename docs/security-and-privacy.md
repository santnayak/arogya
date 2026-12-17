# Arogya — Security and Privacy

**Status:** Draft  
**Document:** `docs/security-and-privacy.md`  
**Related:** `docs/product.md`, `docs/architecture.md`

---

# 1. Purpose

Arogya stores sensitive personal health information.

Security and privacy are therefore core architectural concerns rather than optional features.

This document defines the initial security principles, trust boundaries, threat assumptions, and minimum engineering requirements.

It does not claim that Arogya currently provides protection against every threat described here.

---

# 2. Security Objectives

Arogya should protect:

- health measurements
- symptoms
- medication information
- diagnoses
- medical documents
- notes
- account information
- authentication credentials
- backups
- exported data

Primary objectives:

```text
Confidentiality
Integrity
Availability
User control
```

---

# 3. Privacy Principle

> Arogya should collect and expose only the information required to provide its functionality.

Arogya must not monetize personal health information.

Arogya should not require unnecessary third-party services.

---

# 4. Initial Trust Model

For initial development:

```text
Developer machine
      │
      │ trusted
      ▼
Arogya API
      │
      ▼
PostgreSQL
```

The initial development environment assumes the host machine is trusted.

This assumption must be reconsidered before exposing Arogya to untrusted networks.

---

# 5. Threat Model

Arogya should progressively protect against:

## Network interception

An attacker should not be able to read health information while it travels over an untrusted network.

Production deployments should use TLS.

---

## Unauthorized remote access

A network-accessible Arogya instance must eventually require authentication.

The initial local development milestone may operate without authentication.

Such an instance must not be treated as safe for public exposure.

---

## Accidental database exposure

Database services should not be unnecessarily exposed to external networks.

PostgreSQL should normally be accessible only to the application and trusted administrative environments.

---

## Sensitive logging

Health information must not accidentally appear in application or infrastructure logs.

---

## Credential leakage

Secrets must not be committed to source control.

---

## Malicious or malformed input

External input must be validated before being trusted.

---

## Dependency vulnerabilities

Dependencies should be maintained and periodically reviewed.

---

# 6. Explicit Non-Guarantees

The initial version does not claim protection against:

- a fully compromised host operating system
- malware running under the user's account
- an attacker controlling an authenticated client
- physical access to an unlocked machine
- privileged administrators intentionally accessing the database
- sophisticated forensic attacks against the host

Application-level encryption is not part of the initial milestone.

Zero-knowledge architecture is not part of the initial milestone.

---

# 7. Encryption

## In Transit

Production network communication should use:

```text
HTTPS / TLS
```

Plain HTTP may be used for isolated local development.

---

## At Rest

Application-level field encryption is not required initially.

Deployments may rely on infrastructure-level storage encryption where available.

Future versions may introduce encryption for:

- sensitive database fields
- medical documents
- exports
- backups

Such encryption must be designed together with an explicit key-management strategy.

Do not introduce custom cryptographic schemes.

---

# 8. Authentication

Authentication is not required for the first isolated local-development milestone.

Before Arogya is exposed to:

```text
LAN
Internet
VPN users
multiple users
```

the authentication requirements must be revisited.

Authentication must never rely on security through obscurity.

---

# 9. Authorization

Multi-user authorization is outside the initial scope.

When multi-user support is introduced, access control must be enforced by the backend rather than relying solely on client behavior.

---

# 10. Passwords

When password authentication is introduced:

Passwords must never be stored in plaintext.

Passwords must be processed using an appropriate password hashing algorithm.

Examples of suitable modern approaches include:

```text
Argon2id
```

Exact authentication architecture will be specified separately.

---

# 11. Secrets

Secrets include:

- database passwords
- authentication secrets
- API tokens
- encryption keys
- private keys

Secrets must not be committed to Git.

Local development configuration should use environment variables.

Repository documentation should use:

```text
.env.example
```

with synthetic placeholder values.

---

# 12. Health Data in Source Control

Real personal health information must never be committed.

This includes:

- actual measurements
- real blood reports
- prescriptions
- diagnoses
- medical documents
- exported health datasets

Tests must use synthetic data.

Example synthetic test data:

```text
glucose = 100 mg/dL
weight = 70 kg
blood_pressure = 120/80 mmHg
```

Such values exist only for software testing and do not represent a real individual.

---

# 13. Logging

Logs must avoid sensitive health information.

Do not routinely log:

```text
measurement values
symptom descriptions
medical notes
medication names
document contents
request bodies containing health data
authentication credentials
tokens
cookies
```

Acceptable operational logging may include:

```text
request method
route
status code
duration
internal correlation ID
error category
```

provided these do not expose health information.

---

# 14. Error Responses

Public API errors must not expose:

- stack traces
- SQL statements
- database credentials
- internal filesystem paths
- environment variables
- secrets
- unrelated health information

Detailed debugging information may be available in controlled development environments.

---

# 15. Input Validation

All external input must be treated as untrusted.

Validate:

- request structure
- data types
- required fields
- allowed units
- timestamps
- identifier formats
- bounded fields such as severity

Use parameterized database access through the persistence framework.

Do not construct SQL queries using untrusted string concatenation.

---

# 16. Database Exposure

PostgreSQL should not be publicly exposed by default.

In Docker deployments:

```text
Client
   │
   ▼
Arogya API
   │
internal network
   ▼
PostgreSQL
```

should be preferred over:

```text
Internet
   │
   ▼
PostgreSQL
```

---

# 17. API Exposure

The API should expose only required information.

Do not expose internal database fields simply because they exist.

API schemas are explicit security boundaries.

---

# 18. CORS

CORS configuration must be explicit.

Do not default production configuration to unrestricted origins such as:

```text
*
```

unless a documented requirement specifically requires it and the security consequences are understood.

Development configuration may be more permissive where necessary.

---

# 19. Medical Documents

Medical document support is future functionality.

When introduced, uploaded files must be treated as untrusted input.

Future security design must consider:

- file size limits
- content type validation
- malicious files
- filename sanitization
- storage isolation
- access control
- encryption
- backup behavior

Original filenames must not be trusted as safe filesystem paths.

---

# 20. External Integrations

External health integrations create additional trust boundaries.

Examples:

```text
Samsung Health
Health Connect
Apple Health
RENPHO
```

Before adding an integration, document:

- what data leaves Arogya
- what data enters Arogya
- which external party receives information
- required credentials
- credential storage
- permissions requested
- provenance

An integration must not be described as private merely because Arogya stores a local copy.

---

# 21. AI Privacy

Health information must not be sent to external LLM providers by default.

Future AI functionality should prefer local inference.

Any external AI integration involving health data requires an explicit privacy decision.

AI functionality must never be silently enabled.

---

# 22. Backups

Backups contain sensitive health information.

Future backup functionality must consider:

- confidentiality
- integrity
- restoration
- retention
- deletion

A secure primary database combined with an exposed backup is not a secure system.

---

# 23. Exports

Health-data exports are sensitive.

Future export functionality should warn users appropriately and produce deterministic, documented formats.

Exported data falls outside Arogya's protection once transferred elsewhere.

---

# 24. Dependency Security

Avoid unnecessary dependencies.

Dependencies increase the attack surface.

Before adding a runtime dependency:

1. establish why it is required
2. prefer maintained libraries
3. avoid obscure packages for security-sensitive functionality
4. use established cryptographic libraries rather than custom implementations

---

# 25. Security Headers

When a web frontend is introduced, appropriate browser security controls should be considered.

Examples include:

```text
Content-Security-Policy
X-Content-Type-Options
Referrer-Policy
```

Exact requirements belong to the web deployment specification.

---

# 26. Development Mode

Development convenience must not silently become production behavior.

Examples:

```text
debug mode
permissive CORS
plain HTTP
default credentials
database port exposure
```

Production configuration must explicitly disable unsafe development behavior.

---

# 27. Security Testing

Security-relevant behavior should be tested where practical.

Examples:

- malformed input rejected
- invalid identifiers rejected
- secrets absent from responses
- sensitive fields absent from logs
- unsupported units rejected
- unexpected payload fields handled according to API policy

Security tests should become part of normal automated testing rather than a separate final-stage activity.

---

# 28. Future Encryption Architecture

Application-level encryption may be considered later.

Potential targets include:

```text
measurement values
symptoms
medication information
notes
medical documents
backups
exports
```

Encryption must not be implemented until key management, recovery, backup, and operational implications are specified.

The existence of sensitive data alone is not justification for ad-hoc cryptography.

---

# 29. Security Decision Rule

When making a security-sensitive design decision, ask:

1. What information are we protecting?
2. From whom are we protecting it?
3. Where does plaintext exist?
4. Where are secrets stored?
5. What happens if the database is stolen?
6. What happens if the host is compromised?
7. What operational complexity does the mitigation introduce?
8. Can the mitigation be tested?

Document significant security decisions.

---

# 30. Current Security Position

For the initial local-development milestone:

```text
✓ Input validation
✓ Secret hygiene
✓ Sensitive logging restrictions
✓ Database isolation
✓ Synthetic test data
✓ Explicit API schemas

Later:

○ Authentication
○ HTTPS deployment
○ Authorization
○ Encrypted documents
○ Encrypted backups
○ Application-level encryption
○ Security hardening
```

This list describes scope, not a security certification.

---

# 31. Guiding Principle

> Arogya should make privacy-preserving behavior the easiest default while remaining understandable enough for the owner to operate and audit.