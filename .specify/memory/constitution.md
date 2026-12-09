# Movfit API Constitution

## Core Principles

### I. Architectural Integrity (NON-NEGOTIABLE)

- The code MUST follow Clean and Hexagonal Architecture, DDD, SOLID, and the Repository Pattern.
- Dependencies MUST point inward. Domain code MUST NOT depend on application, HTTP, or
  infrastructure code, frameworks, or persistence libraries. Application code MUST NOT depend on
  HTTP or infrastructure implementations.
- Application and domain code MUST reach persistence and external systems only through contracts.
- Each module MUST own a cohesive part of the domain and expose only what others need.

Rationale: business rules must survive changes of transport, framework, and storage.

### II. Type Safety and Maintainability

- TypeScript MUST be strict, and compiler or linter checks MUST NOT be weakened or suppressed.
- Architectural boundaries MUST have explicit typed contracts.
- All external data, including client input and third-party responses, MUST be validated at runtime.
- Implementations MUST be the simplest that is correct. An abstraction or dependency MUST NOT be
  added without a present need.

### III. Test-Driven Development (NON-NEGOTIABLE)

- New functionality and bug fixes MUST follow Red-Green-Refactor: a test fails for the expected
  reason before the code that makes it pass is written.
- Every bug fix MUST include a test that reproduces the bug.
- Business rules and application behavior MUST be covered by automated tests (Jest; Supertest for
  HTTP end-to-end) before work is considered complete.

### IV. Security and Data Privacy (NON-NEGOTIABLE)

- Routes MUST require authentication unless explicitly declared public.
- Every access to user-owned data MUST be authorized and scoped to the authenticated user.
- Passwords MUST be stored only as salted hashes from an adaptive algorithm.
- Sensitive data, including health data and credentials, MUST be encrypted in transit and at rest.
- Secrets MUST come from the environment or a secret manager and MUST NOT be committed.
- Sensitive data MUST NOT appear in logs, error responses, or monitoring tools.

### V. Performance and Accessibility

- The API MUST remain usable by low-end mobile devices on slow or unstable networks.
- Collections that can grow without limit MUST be bounded (pagination or an enforced range).
- Queries, payloads, and background work MUST have controlled cost. Unbounded and N+1 queries
  MUST NOT be introduced.
- Each feature specification MUST define measurable performance requirements.
- Operations SHOULD remain correct when more than one API instance runs.

### VI. Technology Constraints

- The mandatory stack is NestJS, TypeScript, PostgreSQL, Redis, RxJS, Jest, Supertest, Biome, and
  Lefthook. Replacing any of them requires an amendment.
- Prisma is the current ORM, not a permanent constraint. Persistence implementations MUST be
  replaceable without changing application or domain code.

### VII. RESTful API Integrity

- The API MUST be RESTful, with consistent resource naming and correct HTTP method and status
  code semantics.
- Errors MUST use one shared representation with a stable machine-readable code.
- Every public contract MUST be documented in OpenAPI.
- Changes within an API version MUST be backward compatible. A breaking change requires a new
  version or explicit approval with a client migration plan.

### VIII. Observability

- Logs MUST be structured and allow the entries of one request or job to be correlated.
- Unexpected errors and failures of background jobs and external services MUST be reported with
  enough context to diagnose them.
- Production MUST have application monitoring and health visibility.
- Observability MUST comply with Principle IV.

### IX. Controlled Evolution

- Architectural and technological changes MUST be justified in writing and approved by the project
  owner before implementation.
- Existing contracts (HTTP, repository, and persisted data) MUST NOT be broken without that
  approval.
- Work MUST NOT include unrelated changes.

## Specification and Plan Compliance

- Specifications MUST state the security, privacy, performance, and compatibility requirements of
  the feature.
- Plans MUST pass a Constitution Check against Principles I-IX before design and again after it.
- Task lists MUST order tests before the implementation they cover.
- Any deviation MUST be recorded in the plan under Complexity Tracking, with its reason and the
  rejected compliant alternative, and MUST be approved before implementation.

## Development Workflow and Quality Gates

- Type checking, linting, and unit tests MUST pass before work is complete. Affected end-to-end
  tests MUST also pass.
- Git hooks MUST NOT be skipped.
- Coding and Git conventions live in `.claude/rules/` and MUST be followed. `CLAUDE.md` describes
  the product. Neither may contradict this constitution.

## Governance

- This constitution prevails over other project practices and documents.
- **Amendments** MUST be proposed in writing with rationale and impact, approved by the project
  owner, and include a migration plan when existing code or contracts are affected.
- **Versioning** is semantic: MAJOR removes or redefines a principle or governance rule; MINOR adds
  or materially expands one; PATCH clarifies wording.
- **Compliance** MUST be verified in every plan and code review. A reviewer MUST block an
  unapproved violation.
- **Existing violations** are not precedent. New code MUST comply, or record the deviation as above.
  Fixing existing code requires its own approved work.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
