# Implementation Plan: API Audit and Remediation

**Branch**: `001-api-audit-remediation` (feature directory name; no git branch was created) | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-api-audit-remediation/spec.md`

## Summary

The read-only audit found 42 confirmed defects (1 critical, 9 high, 22 medium, 10 low), 11 potential
risks and 6 optional improvements: see [findings.md](./findings.md). Remediation runs in dependency-aware
phases (security → data integrity → functional → architecture → maintainability) with Red-Green-Refactor
for every behavioral change, inside the current stack and module layout.

**Nothing is corrected until the owner has reviewed the register and answered the open questions (FR-008).**

## Technical Context

**Language/Version**: TypeScript on Node.js 24.22.3; pnpm 12.18.0

**Primary Dependencies**: NestJS 11 (Fastify), Prisma 7 (`@prisma/adapter-neon`), ioredis, passport-jwt, jose, `@nestjs/throttler`, `@nestjs/schedule`, nestjs-cls, class-validator, Swagger, Biome, Lefthook

**Storage**: PostgreSQL (Neon), Redis, S3-compatible image storage

**Testing**: Jest (unit), Supertest (e2e)

**Target Platform**: Linux server; clients are the Android and iOS apps

**Project Type**: web-service (REST, URI version `v1`)

**Performance Goals**: p95 ≤ 500 ms server-side for common operations at 10,000 daily active users (external-service calls reported separately)

**Constraints**: no new product features; Prisma stays; breaking contract changes only when a correction requires them, documented in [contracts/](./contracts/api-changes.md); destructive operations and new services or tools need approval

**Scale/Scope**: 17 modules, 87 routes, 5 cron jobs, 49 migrations, 146 test suites

## Inventory

- **Modules** (`src/modules/`): auth, body-measurement, diet (diet-preference, meal, meal-planner, recipe), food, health-profile, hydration, macro-target (calibration), mail, nutrition, onboarding, profile, step-count, upload, user, weather, weight-log, workout (plan, preference, session).
- **Layers per module**: `domain/` (entities, abstract-class repositories) → `application/` (use cases, services, validators) → `infra/` (Prisma repositories, providers, mappers, crons) and `http/` (controllers, DTOs, presenters).
- **Entry points**: HTTP (`main.ts`, `app.module.ts`), 5 crons (food enrichment, weather forecast, hydration climate, macro-target suggestion, orphan images), seed.
- **Cross-cutting**: global guards (JWT → onboarding → throttler), `ValidationPipe` (whitelist, forbid unknown), exception filter, profile-context interceptor, request context, transaction context.
- **External services**: Neon PostgreSQL, Redis, S3 storage, SMTP, Google and Apple JWKS, USDA, Open Food Facts, MET Norway.
- **Configuration and tooling**: `.env.*`, `tsconfig.json`, `biome.json`, `nest-cli.json`, `prisma.config.ts`, `lefthook.yml`, `pnpm-workspace`. No CI workflow exists.

## Baseline (2026-12-09)

| Check | Command | Result |
|---|---|---|
| Typecheck | `pnpm typecheck` | PASS |
| Strict probe | `tsc --strict --noImplicitAny` | 1 error |
| Lint | `pnpm lint` | **FAIL**, 3 errors (AUD-037) |
| Unit tests | `pnpm test` | PASS, 146 suites, 564 tests |
| Coverage | `jest --coverage` | statements 53.51%, branches 47.22%, functions 53.2%, lines 52.72% |
| Build | `pnpm build` | PASS |
| Dependency audit | `pnpm audit --prod` | 38 advisories: 1 critical, 22 high, 13 moderate, 2 low |
| e2e | `pnpm test:e2e` | **NOT RUN**: it migrates and deletes data in a remote test database and uses the shared Redis (Q-04). One suite cannot load (AUD-029) |

Line coverage by module: auth 78, body-measurement 52, diet 52, food 71, health-profile 36, hydration 38,
macro-target 58, mail 64, nutrition 39, onboarding 27, profile 22, step-count 40, upload 71, user 15,
weather 77, weight-log 38, workout 54; shared 83, http 41, infra 13 (percent).

## Audit Coverage Matrix

`●` finding or risk recorded · `○` inspected, nothing recorded · `◐` partially inspected · `–` not applicable

Dimensions: 1 architecture, 2 business rules, 3 bugs, 4 security, 5 data, 6 HTTP/docs, 7 validation/errors,
8 duplication/deps, 9 performance, 10 tests, 11 operations, 12 naming.

| Area | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| auth | ● | ○ | ○ | ● | ○ | ● | ● | ○ | ○ | ● | ● | ○ |
| user | ● | ○ | ○ | ○ | ○ | ● | ○ | ● | ○ | ● | ○ | ○ |
| mail | ○ | – | ○ | ● | – | – | ○ | ○ | ○ | ○ | ○ | ○ |
| upload | ● | ○ | ○ | ● | ● | ● | ○ | ○ | ○ | ○ | ● | ○ |
| profile | ● | ● | ● | ● | ● | ● | ● | ○ | ○ | ● | ○ | ● |
| onboarding | ● | ○ | ○ | ○ | ○ | ● | ● | ○ | ○ | ● | ○ | ○ |
| health-profile | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ● | ○ | ● |
| diet | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ● |
| food | ● | ○ | ● | ● | ○ | ● | ● | ○ | ● | ● | ○ | ○ |
| nutrition | ● | ○ | ● | ○ | ● | ● | ● | ○ | ● | ● | ○ | ● |
| macro-target | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ● | ● | ● | ○ |
| hydration | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ○ |
| weather | ○ | ● | ○ | ○ | ○ | – | ○ | ○ | ● | ○ | ● | ○ |
| weight-log | ● | ● | ○ | ○ | ● | ● | ● | ○ | ● | ● | ○ | ● |
| body-measurement | ● | ● | ○ | ○ | ● | ● | ● | ● | ● | ● | ○ | ○ |
| step-count | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ● | ○ | ○ |
| workout | ● | ● | ● | ○ | ● | ● | ● | ● | ● | ● | ○ | ○ |
| shared, http, infra | ● | – | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ○ |
| schema, migrations | – | ○ | ○ | ○ | ● | – | – | ● | ● | ○ | ● | ○ |
| config, tooling, deps | – | – | – | ● | – | – | ● | ● | – | ● | ● | ○ |

### Not yet inspected in depth (completed by T005–T009 on 2026-12-09; results in verification.md; the matrix above has no `◐`)

FR-001 asks for the whole codebase. These parts were not reviewed line by line and are the first task of
Phase 0, before the owner review closes:

- pure calculation utilities: macro target, hydration goal, climate adjustment, meal-planner solver and ranking, food classification, weather summary (they have unit tests);
- mappers and presenters, apart from the ones involved in a finding;
- SQL of the 49 migrations (the resulting `schema.prisma` was reviewed in full);
- Swagger schema accuracy per route, and assertion quality of existing tests.

Findings can be added by that pass. Nothing was probed against a running database, so concurrency
findings rest on code inspection until their Red test reproduces them.

## Constitution Check

*GATE: passed before research and re-checked after design. "Code today" lists gaps that are findings; "Plan" says whether the remediation respects the principle.*

| Principle | Code today | Plan (pre-research) | Plan (post-design) |
|---|---|---|---|
| I. Architecture | AUD-031, 032 | PASS | PASS: refactor keeps inward dependencies |
| II. Type safety and simplicity | AUD-014, 015, 021, 033 | PASS | PASS: existing validators, no new abstraction |
| III. TDD | AUD-030 | PASS | PASS: Red first for every behavior change |
| IV. Security | AUD-001–013, RSK-01/03 | PASS | PASS, at-rest encryption relies on the provider (see below) |
| V. Performance | AUD-026–028 | PASS | PASS; load proof depends on Q-05 |
| VI. Stack | — | PASS | PASS: no replacement |
| VII. REST | AUD-017, 036, 041 | PASS | PASS: breaking changes listed in contracts |
| VIII. Observability | AUD-024, 034 | PASS | PARTIAL: external monitoring waits for Q-09 |
| IX. Controlled evolution | — | PASS | PASS: approval gates below |

## Remediation Phases

Each phase ends with typecheck, lint, unit tests, build and the affected e2e tests green. One finding
(or one tightly coupled group) per commit; commits happen only when you ask.

| Phase | Findings, in order | Depends on | Exit criteria |
|---|---|---|---|
| 0. Gate and green baseline | finish deep review → owner review → AUD-037, AUD-029 | Q-01…Q-12 answered or deferred; Q-04 for e2e | Lint passes, every e2e suite loads, e2e baseline recorded |
| 1. Security | AUD-001, 004, 002, 005, 011, 006, 003, 008, 009, 010, 012, 013, 007 | Q-06 (001); AUD-006 before 003; 003 before 008; Q-02, Q-03 | No open critical or high security finding without a disposition |
| 2. Data integrity | AUD-014, 015, 016, 021, 017, 018, 019, 020 | Q-06 | Invalid states rejected; no 500 for conflicts |
| 3. Functional and performance | AUD-022, 023, 024, 025, 027, 028, 026 | 027 before 028; Q-06 (026) | Behavior tests green; query counts constant |
| 4. Architecture, safety net, operations | AUD-030, 032, 031, 033, 034, 035, 036 | Phases 1–3 done; Q-08; 036 last | Boundary searches empty; strict typecheck; coverage ≥ baseline |
| 5. Maintainability | AUD-038, 039, 040, 041, 042; approved IMP | AUD-039 may land with 027; Q-10, Q-11 | Every finding has a final disposition |

AUD-022 is a two-line fix with high user impact; it can move to the start of Phase 1 if you prefer.

**AUD-030 is not deferred to Phase 4 for touched code**: each repository changed in Phases 1–3 gets its
test in the same change. Phase 4 covers only the remainder.

## Verification Strategy

**Behavioral corrections** (Red-Green-Refactor): write the test named by the acceptance criterion, see it
fail for the stated reason, make the smallest fix, refactor with tests green. Use unit tests for use cases,
validators and DTOs; e2e for HTTP status, guards and throttling; integration tests on a disposable database
for transactions, constraints and concurrency.

**Structural and non-behavioral changes**:

| Change | Verification |
|---|---|
| Layering refactor (AUD-031/032) | Existing assertions unchanged; response snapshots of affected routes identical before and after; import search empty |
| Strict mode (AUD-033) | Typecheck |
| Dependencies (AUD-006) | `pnpm audit --prod`, all gates, startup smoke test |
| Index migration (AUD-028) | Migration applies on a disposable database; `EXPLAIN` before and after |
| Configuration (AUD-035) | Startup with a missing and with a complete environment |
| Dead code (AUD-038) | Reference search, typecheck, build |
| Documentation (AUD-036) | Generated OpenAPI lists the statuses |

**Final regression (FR-017)**: rerun every baseline command plus e2e and compare in one table; coverage
not lower than baseline; the scenarios in [quickstart.md](./quickstart.md); measured p95 (PF-005) if Q-05
is approved, otherwise recorded as unverified; every finding with a disposition (Fixed, Rejected,
Deferred, Accepted risk, Declined).

## Approval Gates

- **Business rules**: answered (Q-01, Q-06, Q-07, Q-12).
- **Destructive operations**: running e2e against the remote test database (Q-04); dropping columns (Q-10); any database reset.
- **Architecture, tools, services**: Q-02, Q-05, Q-08, Q-09.
- **Breaking contracts**: pre-approved only when a correction requires it (CP-001); naming-only changes need Q-11.

## Project Structure

### Documentation (this feature)

```text
specs/001-api-audit-remediation/
├── spec.md
├── plan.md
├── findings.md              # audit register
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/api-changes.md
└── tasks.md                 # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── modules/<module>/{domain,application,infra,http}/
├── shared/{contracts,context,errors,utils}/
├── http/{decorators,errors,filters,guards,interceptors}/
└── infra/{config,database}/
prisma/{schema.prisma,migrations/}
test/*.e2e-spec.ts
```

**Structure Decision**: keep the existing layout. The only move is the error base classes from
`src/http/errors` to `src/shared/errors` (AUD-031, subject to Q-08).

## Complexity Tracking

| Deviation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| External monitoring not planned (VIII) | Owner declined it for now (Q-09) | Adding one unasked violates the approval rule |
| Health data not encrypted at field level (IV) | At-rest encryption is delegated to the database provider (not verified) | Field encryption needs a data migration and key management |
