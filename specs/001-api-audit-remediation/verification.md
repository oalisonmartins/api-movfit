# Verification log: API Audit and Remediation

Evidence for every task. Values of secrets are never recorded (FR-007).

## Baseline (plan.md, 2026-12-09) vs. re-run (T002)

| Check | Command | Plan baseline | Re-run 2026-12-09 | Deviation |
|---|---|---|---|---|
| Typecheck | `pnpm typecheck` | PASS | PASS | none |
| Lint | `pnpm lint` | FAIL, 3 errors (AUD-037) | FAIL, 3 errors | none |
| Unit tests | `pnpm test` | PASS, 146 suites, 564 tests | PASS, 146 suites, 564 tests | none |
| Coverage | `pnpm test:cov` | 53.51 / 47.22 / 53.2 / 52.72 % | 53.51 / 47.22 / 53.2 / 52.72 % | none |
| Build | `pnpm build` | PASS | PASS | none |
| Dependency audit | `pnpm audit --prod` | 38: 1 critical, 22 high, 13 moderate, 2 low | 38: 1 critical, 22 high, 13 moderate, 2 low | none |
| e2e | `pnpm test:e2e` | NOT RUN | see T013 | n/a |

## Test environment (T003)

- Owner confirmation (2026-12-09): every database and the Redis in use are disposable (development, no real data).
- `TEST_DATABASE_URL`: defined in `.env.development` (gitignored); differs from `DATABASE_URL`, as `test/setup-e2e.ts` requires.
- `REDIS_URL` for tests: defined in `.env.development`; scheme `rediss://`. `test/auth.e2e-spec.ts` reads `process.env.REDIS_URL`.
- Values not printed.

## Production Redis TLS (T004, RSK-03)

- Pending the owner's answer.
- Observation: the local, gitignored `.env.production` has `REDIS_URL` with scheme `redis://` (not `rediss://`). It may not be the deployed value. Only the scheme was read.

## Per-finding evidence

| ID | RED evidence | GREEN evidence | Disposition |
|---|---|---|---|
| AUD-001 | | | |
| AUD-002 | | | |
| AUD-003 | | | |
| AUD-004 | | | |
| AUD-005 | | | |
| AUD-006 | | | |
| AUD-007 | | | |
| AUD-008 | | | |
| AUD-009 | | | |
| AUD-010 | | | |
| AUD-011 | | | |
| AUD-012 | | | |
| AUD-013 | | | |
| AUD-014 | | | |
| AUD-015 | | | |
| AUD-016 | | | |
| AUD-017 | | | |
| AUD-018 | | | |
| AUD-019 | | | |
| AUD-020 | | | |
| AUD-021 | | | |
| AUD-022 | | | |
| AUD-023 | | | |
| AUD-024 | | | |
| AUD-025 | | | |
| AUD-026 | | | |
| AUD-027 | | | |
| AUD-028 | | | |
| AUD-029 | | | |
| AUD-030 | | | |
| AUD-031 | | | |
| AUD-032 | | | |
| AUD-033 | | | |
| AUD-034 | | | |
| AUD-035 | | | |
| AUD-036 | | | |
| AUD-037 | | | |
| AUD-038 | | | |
| AUD-039 | | | |
| AUD-040 | | | |
| AUD-041 | | | |
| AUD-042 | | | |
| RSK-01 | | | |
| RSK-02 | | | |
| RSK-03 | | | |
| RSK-04 | | | |
| RSK-05 | | | |
| RSK-06 | | | |
| RSK-07 | | | |
| RSK-08 | | | |
| RSK-09 | | | |
| RSK-10 | | | |
| RSK-11 | | | |
| AUD-043 | | | |
| AUD-044 | | | |
| AUD-045 | | | |
| AUD-046 | | | |
| AUD-047 | | | |
| AUD-048 | | | |
| AUD-049 | | | |
| AUD-050 | | | |
| RSK-12 | | | |
| RSK-13 | | | |
| RSK-14 | | | |
| RSK-15 | | | |
| RSK-16 | | | |
| RSK-17 | | | |
| RSK-18 | | | |
| RSK-19 | | | |
| RSK-20 | | | |
| RSK-21 | | | |

## Phase 3 evidence (T011–T014)

- T011 (AUD-037): `pnpm lint:fix` changed only the 3 expected files; `pnpm lint` exit 0; `pnpm test` 146 suites / 564 tests. Commit `b4ccb56`.
- T012 (AUD-029): `test/notification.e2e-spec.ts` deleted; `grep -r "modules/notification" test src` empty. Commit `f011804`.
- T013 (AUD-029): `pnpm test:e2e` on the disposable database and Redis, exit 0. Baseline: `auth.e2e-spec.ts` PASS, `social-auth.e2e-spec.ts` PASS; 2 suites, 8 tests, 0 failures. No pre-existing failures.
- T014 (AUD-030): `tsconfig.json` `include` now has `test` (was only `test/auth.e2e-spec.ts`). `pnpm typecheck` and `pnpm build` pass without further changes. Commit `2f8a8e1`.
- Checkpoint F: typecheck, lint, unit tests, build green; e2e green.

## Phase 2 review results (T005–T009)

Reviews ran read-only on 2026-12-09 (general-purpose agents; the `backend-engineer` type was unavailable). AUD-043, 044 and 045 were re-checked by the orchestrator; the rest rest on the reviewers' code reading.

| Task | Scope | Result |
|---|---|---|
| T005 | macro-target utils; hydration utils; meal-planner utils; food utils; weather utils, use case and provider | macro-target none; hydration none; food none (name tables of `classify-food` and reference portions read for logic only); meal-planner AUD-050, RSK-12, RSK-13, RSK-14; weather AUD-043, RSK-15 |
| T006 | 14 mappers, 13 presenters | none defective; RSK-16 |
| T007 | 49 migrations vs `schema.prisma` | RSK-17 to RSK-21; index set matches the schema except indexes of dropped tables |
| T008 | Swagger of 24 controllers (87 routes) and test quality | AUD-044, 045, 046, 047, 048, 049; no `.only`/`.skip`/snapshots |
| T009 | Coverage matrix | no `◐` left in `plan.md`; additions in `findings.md` ("Additions from the deep review") |

Not verified: no database was queried, so RSK-17 to RSK-21 are not tested; `/docs-json` was not generated, so AUD-044 to AUD-046 come from the code; 115 bare `toHaveBeenCalled()` were not all inspected.

## Owner approval (T010)

Owner approved the review on 2026-12-09 (tasks.md T010). Condition: the T009 additions are reported to the owner before their corrections start. Reported in the final message of this run; RSK-12 (High) and RSK-18 (needs an owner answer) are highlighted.

## New findings

AUD-043 to AUD-050 and RSK-12 to RSK-21 (see `findings.md`). No new Critical. Highest: RSK-12 (High, exponential portion search, authenticated stall).
