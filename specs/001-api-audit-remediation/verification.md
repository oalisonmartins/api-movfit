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
| AUD-001 | 8 cases (4 per use case) failed: promise resolved instead of rejected | `pnpm jest src/modules/hydration` 39 passed; valid 366-day range still reaches `findOrCreateMany` | Fixed `847f985` |
| AUD-002 | 6 tests: no `type` claim; refresh token accepted by strategy; access token reached refresh; swapped tokens accepted by signout | `pnpm jest src/modules/auth` 71 passed; e2e 8 passed (e2e mocks use cases, so token type is covered by unit tests only) | Fixed `7b10fe6` |
| AUD-003 | with `trustProxy: true` a forged X-Forwarded-For changed `request.ip` (expected 203.0.113.9, received 1.2.3.4) | `pnpm jest src/infra/config` 5 passed; `main.ts` has no `true` | Fixed `177ea88` (`TRUST_PROXY=10.0.1.6` set in the gitignored `.env.production`) |
| AUD-004 | 5 failures: limit 1000000/51/0, offset -1/10001 accepted | `pnpm jest src/modules/food` 67 passed; defaults accepted | Fixed `d32739a` |
| AUD-005 | 13 `it.each` cases: empty tag array for lactose, crustáceos, amêndoas, avelã (pt/en/es) | `pnpm jest src/modules/diet` 131 passed; new additive field `unrecognizedLabels` | Fixed `18a1dc1` |
| AUD-006 | 38 advisories: 1 critical, 22 high, 13 moderate, 2 low | 7 advisories: 0 critical, 1 high, 6 moderate; e2e 8 passed; boot smoke HTTP 200 on /docs | Fixed `0696794`; 1 high + 6 moderate remain, see below |
| AUD-007 | n/a (configuration) | No code change | Deferred, owner-approved 2026-12-09; trigger: before launch |
| AUD-008 | expected [401,401,401,401,401,429,429], received 401 at the end (no IP throttling before auth) | `test/throttler-order.e2e-spec.ts` 2 passed; e2e 3 suites / 10 tests passed | Fixed `34064bd`; limit 300/min per IP needs owner sign-off |
| AUD-009 | claim tests failed (provider had no `claim`); concurrency tests expected 1 success, got 0 (mock-level RED: the mocked `claim` was missing) | `pnpm jest src/modules/auth` 77 passed; Redis integration test NOT done (see below) | Fixed `77b2ed6`; integration proof pending |
| AUD-010 | mail awaited (promise pending); mailer failure thrown | `pnpm jest forgot-password.use-case` 5 passed | Fixed `e50e41c` |
| AUD-011 | 4 tests: foreign/external image URL accepted in diet and add-meal-recipe | `pnpm jest src/modules/diet` 147 passed | Fixed `f739d10` |
| AUD-012 | signout with another user's token: promise resolved instead of rejected | auth specs 78 passed | Fixed `9a74b15` |
| AUD-013 | 3 of 4: 73-byte password, 40×'é' (84 bytes) and 101-char name produced no validation error | auth specs 82 passed | Fixed `2f442d5` |
| AUD-014 | use-case tests accepted weight -50 / 1200 lb; create-profile spec showed value accepted | `pnpm jest src/modules/profile src/modules/onboarding` 31 passed; validator specs written with the validators (no separate RED); DTO-level language/locale not covered over HTTP | Fixed `1800e14` |
| AUD-015 | 12 profile + 16 other DTO tests: no error for null on non-nullable field | full suite green after each commit | Fixed `3b2f9c2`, `5728ec4`, `c4280b3`, `b859e13`, `324cfa8` |
| AUD-016 | RED recorded under tasks T050, T051 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-017 | RED recorded under tasks T052, T053 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-018 | RED recorded under tasks T054, T055 (section "Integration lot with the configured database and Redis (2026-12-09)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-019 | RED recorded under tasks T056, T057 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-020 | RED recorded under tasks T058, T059 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-021 | RED recorded under tasks T060, T061 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-022 | `execute` called without trainingStyle/weeklyCardioMinutes (also null) | `pnpm jest src/modules/workout/workout-preference` 18 passed | Fixed `09a002e` |
| AUD-023 | RED recorded under tasks T062, T063 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-024 | RED recorded under tasks T064, T065 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-025 | RED recorded under tasks T066, T067 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-026 | RED recorded under tasks T071, T072 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-027 | RED recorded under tasks T068, T069 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-028 | RED recorded under tasks T070 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-029 | RED recorded under tasks T012, T013 (section "Phase 3 evidence (T011–T014)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-030 | Only 4 specs existed for repositories (none persistence) | `pnpm test:integration` 8 suites / 18 tests: hydration entry, completed workout session, workout day, weight log, nutrition log, body measurement, diet repositories and the Redis blacklist | Fixed: every repository touched by phases 4-5 has an integration spec (14 suites, 40 tests); untouched repositories listed in T073 notes |
| AUD-031 | RED recorded under tasks T078, T079, T080, T081 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-032 | RED recorded under tasks T082 (section "Phase 5.4 evidence (T080 c-e, T081, T082)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-033 | RED recorded under tasks T083 (section "Phase 5.4 evidence (T083, T084)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-034 | RED recorded under tasks T076, T077 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-035 | RED recorded under tasks T074, T075 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-036 | RED recorded under tasks T084 (section "Phase 5.4 evidence (T083, T084)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-037 | RED recorded under tasks T011 (section "Baseline (plan.md, 2026-12-09) vs. re-run (T002)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-038 | RED recorded under tasks T085, T086, T087 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-039 | RED recorded under tasks T069, T069 (section "Phase 5.3 evidence (T068-T072)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-040 | n/a | No change: neither session repository had a repository spec when evaluated (T088); both have one now only for the completed-session repository | Deferred (owner-approved): the two repositories return different entities used across modules; see T088 |
| AUD-041 | RED recorded under tasks T090, T091 (section "Phase 5.5 evidence (T090, T091 weight-log and hydration)") | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| AUD-042 | RED recorded under tasks T089 | Gates of the same section; `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` green | Fixed (all its tasks are `[X]` in tasks.md) |
| RSK-01 | `clearPassword` never called on social link of a password user | `pnpm jest src/modules/auth src/modules/user` 77 passed; revocation through `passwordChangedAt` | Confirmed, fixed `094b053` |
| RSK-02 | 4 tests: foreign cover URL accepted by workout plan create/update | `pnpm jest src/modules/workout` 107 passed; new orphan-cron SQL NOT executed against a database | Confirmed, fixed `8d03c1d`; SQL unverified |
| RSK-03 | n/a | Owner (2026-12-09): production Redis uses `redis:` and stays that way | Accepted risk (owner-approved): Redis traffic is unencrypted in transit; revisit if Redis leaves the private network |
| RSK-04 | n/a | n/a | Accepted risk (owner, Q-03); revisit before a second instance |
| RSK-05 | Not reproduced | Analysis: totals use atomic `increment`; the delta is read outside the transaction | Accepted risk (owner-approved) |
| RSK-06 | n/a | Load test (partial): `GET /v1/diets/me` p97.5 186 ms, `/diets/me/active` 54 ms, `/workouts/plans/me` 66 ms, 80 requests, 0 non-2xx, empty account | Accepted risk (owner-approved): crons and realistic volume not measured |
| RSK-07 | n/a | `POST /diets/portions` not measured under load; the cost bound is covered by RSK-12 | Fixed: `POST /diets/portions` p95 483 ms worst case at concurrency 10 (see lot 3) |
| RSK-08 | n/a | n/a | Accepted risk (owner-approved) |
| RSK-09 | n/a | n/a | Accepted risk (owner-approved) |
| RSK-10 | `this.prisma` used in `prisma-nutrition-log.repository.ts` | Now `this.db`; nutrition-log integration spec passes | Fixed |
| RSK-11 | Integration spec: days created with `createMany` share `createdAt` | Reads order by `weekDay, id`; `prisma-workout-day.repository.int-spec.ts` passes | Fixed (confirmed) |
| AUD-043 | `calculateApparentTemperature` returned 36.7 at 40 °C/10%, 33.0 at 35 °C/20%, 28.8 at 30 °C/30% | Floor added; 3 new cases pass; `pnpm jest src/modules/weather src/modules/hydration` 79 passed | Fixed |
| AUD-044 | `grep ApiBearerAuth|addSecurityRequirements src` returned 0 | `/docs-json` of the built app: global `security: [{bearer: []}]`, 8 public operations with `security: []` (health, signup, signin, social, refresh, forgot/reset password), 79 protected inherit; unit spec for `applyPublicRouteSecurity` | Fixed |
| AUD-045 | Controller used `@ApiCreatedResponse` on `PATCH` that returns 200 | `/docs-json` lists 200 for `PATCH /v1/diet-preferences/me`; `POST` keeps 201 | Fixed |
| AUD-046 | `/docs-json` scan: 6 operations with an empty 2xx schema | Scan after the change: remaining empty bodies are intentional (hydration entry delete/update return no body, described); health, export, nutrition-entry create, reset-password now documented | Fixed |
| AUD-047 | No spec for `JwtAuthGuard` and `OnboardingGuard` (the filter already had one) | `jwt-auth.guard.spec.ts` (7) and `onboarding.guard.spec.ts` (3) pass | Fixed |
| AUD-048 | 2 effective e2e suites, both auth | `test/routes-contract.e2e-spec.ts` 10 tests on the real `AppModule` and database: 401 without token on 5 routes, 400 on extra field and out-of-range amount, 404 for another user (hydration entry, diet), export headers and no `passwordHash` | Partial: hydration, diet, user export covered; workout-session and upload not covered |
| AUD-049 | Three `toBeDefined` init tests and three bare `toHaveBeenCalled()` calls | Init tests removed; the three calls now assert their arguments; `pnpm jest src/modules/auth src/modules/diet src/modules/macro-target` 346 passed | Fixed |
| AUD-050 | 6 util files exported more than one function | Each function in its own file (planner vector, nutrient sources, meal status/fit, portion step, food terms); importers updated; typecheck, lint and 879 tests pass | Fixed |
| RSK-12 | A meal with 30 foods did not finish in 60 s | Search limited to 14 foods with options, the rest take their nearest option; the 30-food spec finishes in under 2 s | Fixed (confirmed) |
| RSK-13 | `gramsPerUnit` of 0, -5 or NaN looped | Such portions are ignored; 3 new cases pass | Fixed (confirmed) |
| RSK-14 | n/a | n/a | Deferred (owner-approved): add specs for the listed utilities; needs owner scheduling |
| RSK-15 | n/a | n/a | Deferred (owner-approved): weather refresh changes (exact coordinates, retry backoff, `-0.0` keys) not started |
| RSK-16 | n/a | n/a | Deferred (owner-approved): export mapper allowlist spec and presenter specs not written |
| RSK-17 | n/a | Migrations apply on the test database (`migrate deploy`, no drift) | Deferred (owner-approved): not tested on an empty database |
| RSK-18 | n/a | n/a | Accepted risk (owner-approved) |
| RSK-19 | n/a | n/a | Deferred (owner-approved): CHECK constraints can reject existing rows; needs owner approval |
| RSK-20 | FK columns without usable indexes | Migration `20261209140000_index_foreign_keys` (5 indexes) applied to the test database; `prisma migrate diff` reports no difference | Fixed (EXPLAIN of user delete not run) |
| RSK-21 | n/a | n/a | Deferred (owner-approved): needs a trigram index and a seeded catalogue; owner approval |
| IMP-01 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |
| IMP-02 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |
| IMP-03 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |
| IMP-04 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |
| IMP-05 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |
| IMP-06 | n/a | n/a | Declined (no owner approval; recorded in `findings.md`) |

## Phase 3 evidence (T011–T014)

- T011 (AUD-037): `pnpm lint:fix` changed only the 3 expected files; `pnpm lint` exit 0; `pnpm test` 146 suites / 564 tests. Commit `b4ccb56`.
- T012 (AUD-029): `test/notification.e2e-spec.ts` deleted; `grep -r "modules/notification" test src` empty. Commit `f011804`.
- T013 (AUD-029): `pnpm test:e2e` on the disposable database and Redis, exit 0. Baseline: `auth.e2e-spec.ts` PASS, `social-auth.e2e-spec.ts` PASS; 2 suites, 8 tests, 0 failures. No pre-existing failures.
- T014 (AUD-030): `tsconfig.json` `include` now has `test` (was only `test/auth.e2e-spec.ts`). `pnpm typecheck` and `pnpm build` pass without further changes. Commit `2f8a8e1`.
- Checkpoint F: typecheck, lint, unit tests, build green; e2e green.

## Phase 4 evidence (T015–T035)

Gates after the last commit (`177ea88`): typecheck, lint clean; 166 suites / 664 tests; `pnpm audit --prod` 7 advisories. Implemented by general-purpose agents in sequential batches; the orchestrator re-ran gates after each batch.

**T023 baseline** (`pnpm audit --prod`): 38 advisories, 1 critical, 22 high, 13 moderate, 2 low. Packages: cross-spawn (critical), fastify, @nestjs/platform-fastify, find-my-way, fast-uri, @fastify/static, js-yaml, brace-expansion, minimatch, glob. e2e 2 suites / 8 tests; boot smoke HTTP 200.

**T024 remaining advisories** (disposition proposed, awaiting owner approval):
- `@fastify/static` 9.3.0, 1 high (path traversal route-guard bypass) and 1 moderate: fix needs 10.x (major). The app never registers it (no use in `src/`); it is a peer of platform-fastify and swagger, and Swagger is off in production. Proposed: Accepted risk, or approve the major bump if the Nest peer ranges allow it (not checked).
- `glob` 13.0.6 (3 moderate) and `minimatch` 10.2.5 (2 moderate), through `@nestjs-modules/mailer`: fixes are majors. Proposed: Accepted risk; re-check when the mailer package updates.
- `@nestjs/swagger` was also bumped (^11.4.8) because 11.4.5 pinned `js-yaml` 4.3.0.

**T015–T034 AUD-015 list** of `Update*RequestDto` with `IsOptional` (9): Profile, Diet, DietPreference, Recipe, HydrationEntry, MacroTargetSettings, WorkoutPlan, WorkoutPreference; `UpdateProfileLocationRequestDto` has none. Left nullable: bodyFatPercentage, sweatLevel, weightChangePace, targetDate, description, coverImageUrl, category, trainingStyle, weeklyCardioMinutes. Open: `UpdateWorkoutExerciseDto.id` is still `@IsOptional()` because the app may send `null` for new exercises (Low; confirm with the app team).

**T035 (AUD-007)**: disposition **Deferred (owner-approved, 2026-12-09)**. Trigger: before launch, when the owner creates the production database, Redis and secrets, with a separate `JWT_SECRET` per environment. No configuration changed.

**Observations**
- The boot smoke logged 4 ioredis "wrong version number" TLS errors: the development `REDIS_URL` has scheme `rediss://` but the dev Redis does not seem to speak TLS. It predates these changes and the app still boots. To check with the owner together with T004 (RSK-03).
- With `TRUST_PROXY=10.0.1.6` the proxy must reach the app from exactly that address, or every client shares one IP. `TRUST_PROXY=true` now fails the boot. `.env.development` has the literal `false`, which is accepted as `false`.
- Token-type check: tokens issued before the change have no `type` and now get 401.

## Phase 5.1 evidence (T036–T049)

Gates after `8d03c1d`: typecheck, lint clean; 170 suites / 688 tests; e2e 3 suites / 10 tests.

**Open items**
- **T037 partial**: no integration test of `claim` against the disposable Redis. The development `REDIS_URL` has scheme `rediss://` but the server does not speak TLS (`ERR_SSL_WRONG_VERSION_NUMBER`). This also blocks T073 and T092 parts that need Redis. Needs the owner to fix the URL or scheme (related to T004/RSK-03).
- **AUD-008**: the IP limit of 300 requests per minute is the implementer's choice, not from the spec; NAT and shared networks may hit it. Needs owner sign-off. `@SkipThrottle()` on `app.controller.ts` skips only the default throttler, so that route is now counted by the IP limit.
- **RSK-02**: the changed orphan-image SQL (`workout_days.cover_image_url`) has not been run; no persistence-test harness exists yet (AUD-030, T073).
- **AUD-009 behavior change**: a revoked refresh token of a deleted user now returns `UserNotFound` instead of `Revoked`. Low: `claim` with a TTL of 0 would make Redis reject `EX 0` (same as `add`).
- **Clients** that send external image URLs in inline recipes or workout-day covers now get 400 (documented in contracts).

**Incident**: during batch F an agent ran `. ./.env.development` and the shell echoed `DATABASE_URL` and `TEST_DATABASE_URL`, with credentials, into the session transcript. Nothing was written to a file, commit or log. Recommendation: rotate both credentials (the owner says the databases are disposable, which limits the impact).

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

## Phase 5.2 evidence (T050, T051, T056–T059)

- T050 RED (before the change): `create-weight-log.use-case.spec.ts` "rejects a date after today..." and "rejects a weight outside 20-500 kg", and `create-body-measurement-log.use-case.spec.ts` "rejects a date after today...": `Received promise resolved instead of rejected`. Profile `currentWeightInKg` is written only in `prisma-weight-log.repository.ts` after `upsert`; both validations throw before it, so it stays unchanged (the repository call is asserted `not.toHaveBeenCalled()`). Integration check of the profile row not run (no T003 in this lot).
- T051 GREEN: `assert-log-date-not-in-future.validator.ts` (one per module, error `LOG_DATE_IN_FUTURE`); weight reuses profile `assertValidWeight` (`INVALID_WEIGHT`). Commit 77bc9c7.
- T056 RED: `add-nutrition-entry.use-case.spec.ts` "stores 0 for a nutrient informed as 0 g...": `Expected ObjectContaining {fibersInGrams: 0, addedSugarsInGrams: 0, totalSugarsInGrams: null}`, received `fibersInGrams: null, addedSugarsInGrams: null` (carbohydrates/proteins/fats also `null` when 0).
- T057 GREEN: use case spreads `calculateFoodPortionMacros`.
- T058 RED: `assert-valid-workout-session-period.validator.spec.ts` future completion (+5 min + 1 ms) and duration > 24 h: `Expected constructor: InvalidWorkoutSessionPeriodError, Received function did not throw`.
- T059 GREEN: tolerance 5 min, max duration 24 h (equal to the limit accepted); old sessions still pass (tested). Error message updated.
- Gates: typecheck, lint ok; `pnpm test` 171 suites / 696 tests pass. e2e and build not run.
- No repository file changed, so no new integration tests required.

## Phase 5.2 evidence (T052-T055, T060, T061)

- T052 RED (a): `assert-unique-meal-names.validator.spec.ts` and `diet-meals.service.spec.ts` ("rejects two meals with the same name at different times") failed to load (`Cannot find module '../errors/duplicated-meal-name.error'`): the suite is red because the domain error and validator did not exist; before the change the same payload only failed at the database unique `(diet_id, name)` as a 500. (b) `map-prisma-unique-violation.spec.ts` failed to load (module missing); same cause (P2002 reached the filter as `UNKNOWN_SERVER_ERROR` 500).
- T053 GREEN: `assertUniqueMealNames` (called in `DietMealsService.build` and `assertValidMealDrafts`, error `DUPLICATED_MEAL_NAME`, 409); `mapPrismaUniqueViolation` + `UniqueConstraintViolationError` in `src/infra/database/`, wired in `HttpExceptionFilter` (logs the constraint with `warn`, body stays `{error,status,message,code}`); `PrismaCompletedWorkoutSessionRepository.create` returns the stored session when P2002 and a `clientId` exist. Commit 6b98069. The error class comes from `@prisma/client/runtime/client` (the generated client cannot be loaded by Jest: `./internal/class.js`).
- T052c PENDING (integration, needs disposable DB/Redis harness, not run in this lot): two concurrent `complete` calls with the same `clientId` return the stored session. The real `meta` shape of P2002 through the Neon adapter was not verified (Context7 returned no Prisma 7 adapter detail); the mapper falls back to logging the whole `meta` when `meta.target` is absent.
- T054 RED: `assert-valid-hydration-entry.validator.spec.ts`, `create-hydration-entry.use-case.spec.ts` (suite failed to load: missing `invalid-hydration-entry.error`) and `update-hydration-entry.use-case.spec.ts` (suite failed to load, same cause; also expectations changed to drop `previousAmountInMl`). T054 integration (concurrent updates keep `totalConsumedInMl` = sum of entries; concurrent first writes of a day both succeed) PENDING: no persistence harness yet (T073).
- T055 GREEN: `assertValidHydrationEntry` (1-5,000 ml after unit conversion; `consumedAt` <= now + 5 min; only a sent `consumedAt` is checked), error `INVALID_HYDRATION_ENTRY`. `PrismaHydrationEntryRepository.update` now locks the day log(s) (`increment: 0`, ids sorted), reads the stored amount inside the `$transaction` and applies the delta; `previousAmountInMl` removed from the contract, `amountInMl` optional. `PrismaHydrationLogRepository.create` is an `upsert` on `userId_date` with `update: {}` (all log creation, including the climate cron, goes through it). Commit b7e07c9. Not verified: that Prisma 7 compiles this upsert to native `INSERT ... ON CONFLICT` with the Neon adapter (Context7 had no Prisma 7 detail); if it does not, the race remains.
- T060 RED: new DTO specs (`create-diet`, `create-recipe`, `create-workout-plan`, `create-diet-preferences`, `create-workout-preference`) and extra cases in `update-diet-preference.dto.spec.ts`: 27 reject cases failed (`expect(invalidProperties(...)).toContain(...)` received no error) while the realistic/boundary payloads passed.
- T061 GREEN: `@ArrayMaxSize`/`@MaxLength`/`@Min`/`@Max` per R6 on diet, meal, recipe, diet-preference, plan-diet-portions, workout plan/day/exercise and workout-preference DTOs. Commit b0eeb03. Gaps: no explicit spec for the update-diet, update-recipe and update-workout-plan caps (they share the nested DTOs tested via create); `workoutExercise` free-text/cover URL lengths and workout-set-type names were not in the task and were left as is.
- Gates after T061: typecheck, lint ok; `pnpm test` 180 suites / 753 tests pass.
- Final gates of the lot: typecheck, lint ok; `pnpm test` 180 suites / 753 tests; `pnpm build` exit 0; `pnpm test:e2e` 3 suites / 10 tests pass (the e2e set that exists does not cover these routes).

## Phase 5.3 evidence (T062-T067)

- T062 RED: `update-workout-plan.use-case.spec.ts` "rejects turning a stored rest day into a training day beyond availability": `Received promise resolved instead of rejected` (only the sent days were counted, so one training day passed against availability 3). The companion case (plan already above availability stays editable while the count does not grow) passes before and after.
- T063 GREEN: stored days merged with the sent ones by id; `assertTrainingDaysWithinAvailability` runs on the merged set only when its training-day count exceeds the stored one (the validator now takes `Pick<WorkoutDayInput, "isRest">[]`). Moved after `assertPlanStructure`. Commit c38f4ab. No repository changed.
- T064 RED: `http-exception.filter.spec.ts` "logs the cause of a 500-mapped error...": `Expected number of calls: 1, Received number of calls: 0` (AppError/InternalServerError 500s were never logged; only the unknown-error path was).
- T065 GREEN: the filter logs every `status >= 500` with code, stack and cause stack (no body/user data); the unknown-error path now logs through the same line. P2002 -> 409 mapping and its `warn` are untouched. Commit 6619b48.
- T066 RED: `open-food-facts.provider.spec.ts` invalid JSON body: `Expected constructor: FoodCatalogUnavailableError, Received constructor: SyntaxError`.
- T067 GREEN: `readBody` wrapper identical to the USDA provider. Commit 18b07c2.

## Phase 5.3 evidence (T068-T072)

- T068 RED (query counts, unit level with repository call counts; the repo has no repository integration harness): `get-hydration-logs.use-case.spec.ts` and `get-hydration-entries.use-case.spec.ts` "reads the entries of every day in one repository call": `Expected number of calls: 1, Received number of calls: 30` (30 days, one `hydrationEntryRepository.findMany` per day). `diet-meals.service.spec.ts` (30 meal foods + 10 inline recipe ingredients) `Expected number of calls: 2, Received number of calls: 0` on `findManyByIds` (the old path called `findOne` once per food: 40 queries); `recipe-ingredient-foods.service.spec.ts` same reason (30 foods: 30 `findOne`). Before (PF-002): hydration 1 query per day + 1; foods 1 per food.
- T069 GREEN: `HydrationEntryRepository.findMany` takes `hydrationLogIds` (one `IN` query) and `groupHydrationEntriesByLog` rebuilds the per-day map in log order; the log repository `findMany` no longer includes entries (they were discarded after the goal sync anyway, so each read loaded them twice). `FoodRepository.findManyByIds` (one `findMany`); `DietMealsService.resolveFoods` removed and `RecipeIngredientFoodsService` (now with `resolve`, `build` = uniqueness assert + `resolve`) is the single service (AUD-039). After: hydration 1 entries query per request, foods 1 query per resolved list (per meal and per inline recipe) regardless of size. Responses identical (the new tests compare ids/order and meal totals); the unknown food still raises `FoodNotFoundError`. Commit 1870397.
- Integration tests for `prisma-hydration-entry`, `prisma-hydration-log` and `prisma-food` repositories: not written (no repository integration harness in the repo; T003 only covers e2e). To do when a harness exists.
- T070: hydration entry time queries are not needed (entries are read by `hydrationLogId`, already indexed, and T069 removed the per-day reads), so only `nutrition_entries` gets the index: `@@index([userId, consumedAt])` + migration `20261209120000_add_nutrition_entries_user_consumed_at_index` (`CREATE INDEX`, additive); the read paths are `findMany` by `userId` + `consumedAt` range and `countFoodUsage` (`groupBy` on `userId`, `consumedAt >= since`). `prisma validate` passes. PENDING: `EXPLAIN` before/after and applying the migration on the disposable database were not run because the database URL lives only in the gitignored `.env.development` and the session was not allowed to load it (no values printed or read). Run on the disposable database: `pnpm prisma migrate deploy`, then `EXPLAIN (ANALYZE) SELECT ... FROM nutrition_entries WHERE user_id = $1 AND consumed_at >= $2 AND consumed_at < $3 ORDER BY consumed_at DESC` before and after, and check `Index Scan using nutrition_entries_user_id_consumed_at_idx`. Commit a7c8fd4.
- T071 RED: weight and body-measurement evolution specs "rejects a range of 367 days / an inverted range / a start older than 366 days without an end without querying": `Received promise resolved instead of rejected` (8 cases with nutrition entries), and "limits an unbounded request to the last 366 days ending today": `Received: {"range": {"from": undefined, "to": undefined}}`. Diets, recipes and workout plans: `Expected: "user-1", undefined, {"limit": 21, "offset": 0}`, `Received: "user-1"` (the repository was always asked for every item).
- T072 GREEN: `resolveBoundedDateRange` (shared, error `INVALID_DATE_RANGE`) in the weight, body-measurement and nutrition-entry use cases; `PaginationRequestDto` (`limit` 1-50, `offset` 0-10,000) + `resolvePagination`/`toPage` for diets, recipes and workout plans (repositories fetch `limit + 1`, ordered by `createdAt desc, id desc`). Hydration ranges were already bounded (AUD-001). `.../me/active` routes are unchanged (a single active item). Contract rows in `contracts/api-changes.md`; bounds noted under `research.md` R6. Integration tests for the changed repositories (`prisma-diet`, `prisma-recipe`, `prisma-workout-plan`): not written (no repository integration harness).
- Gates (lot T068-T072): `pnpm typecheck`, `pnpm lint` ok; `pnpm test` 188 suites / 800 tests pass; `pnpm build` ok. `pnpm test:e2e`: NOT COMPLETED. The run sat idle (0% CPU) for about 9 minutes with no output and was killed; the suspect is the unreachable dev database/Redis (broken `rediss://` URL), not the changes. Re-run once the database and Redis respond.

## Phase 5.4 evidence (T074-T077)

- T074 RED: `src/infra/config/validate-env.spec.ts` suite failed to load (`Cannot find module './validate-env'`): nothing validated the environment, so a missing `JWT_SECRET` only surfaced later (or as the `process.env.X as string` cast in `JwtStrategy`).
- T075 GREEN: `EnvironmentVariables` (class-validator) + `validateEnv` in `src/infra/config/`, wired as `ConfigModule.forRoot({ validate })`; the error lists variable names and constraints only, never values; it returns the raw config so `ConfigService` keeps strings. Required: PORT, DATABASE_URL, REDIS_URL, the six JWT variables, SMTP_*, PASSWORD_RESET_URL/DEEP_LINK (all read with `getOrThrow` or at boot). S3, social, weather, USDA, OFF stay optional. `JwtStrategy` now reads `ConfigService` instead of `process.env` casts. `.env.example` comment fixed (`.env.<NODE_ENV>`, default `.env.development`, matching `envFilePath`). Commit 21f7bbe.
- T075 startup check (built app, `env -i` with fictitious inline values, `NODE_ENV=nonexistent` so no `.env*` file was read): incomplete env (only PORT and JWT_SECRET) aborts at `NestFactory` with `Invalid environment variables:` listing the 13 missing names, no values; complete env passes validation and proceeds through module initialisation (stopped by `timeout`; the fictitious DB/Redis are unreachable). Presence of the required keys in `.env.development` was checked by key only (all present, so e2e setup is unaffected). `pnpm test:e2e` not re-run (earlier hang, unreachable dev DB/Redis).
- T076 RED: `request-id-logger.spec.ts` (suite failed to load, module missing), `app.service.spec.ts` and `app.controller.spec.ts` (health reported only `{ health: true }`, never a down database/Redis, no 503), `main.spec.ts` (`enableShutdownHooks` not called, no custom logger). `ConsoleLogger({ json: true })` confirmed in the installed Nest 11.1.27 (`console-logger.service.d.ts`) and Context7.
- T077 GREEN: `RequestIdLogger` (extends `ConsoleLogger({ json: true })`, adds `requestId` from `nestjs-cls` when a request is active); `ClsModule` middleware now `generateId` with `randomUUID()` (client supplied ids are ignored, no log forging); `main.ts` passes the logger and calls `enableShutdownHooks()`; `AppService.check` probes `SELECT 1` and Redis `PING` in parallel with a 3 s timeout, returning only `up`/`down`; the controller sets 503 when unhealthy (route stays public, `SkipThrottle`, `SkipOnboarding`). `DatabaseModule` imported in `AppModule` for the probe. Contract rows added. Built app emits one JSON object per line. No monitoring service added (Q-09).
- Gaps: no log redaction layer (log content is whatever callers log; the filter logs code and stack only); health is not covered by an e2e test; the real 503 against a stopped DB/Redis was not exercised, only unit-tested with fakes.
- Gates: `pnpm typecheck`, `pnpm lint` ok; `pnpm test` 193 suites / 828 tests pass; `pnpm build` ok.

## Phase 5.4 evidence (T078-T080 a, b)

- T078: snapshots outside the repo in `/tmp/claude-1000/s/450952027231/scratchpad/snapshots/` (`before/*.json`, one per affected route and unit system: `GET/POST/PATCH profiles`, `GET users/me`, `GET/POST/PATCH diet-preferences`; produced by the throwaway spec `/tmp/claude-1000/s/450952027231/scratchpad/snapshot-5-4.spec.ts`, which runs the real controllers and use cases over mocked repositories and writes `JSON.stringify` of the return value; the spec was copied into `src/` for the run and deleted). Baseline import lists: `baseline-http-imports-files.txt` (125 files, every `application/`/`domain/` path incl. nested diet submodules) and `baseline-http-imports-lines.txt`. With the T081 command (`src/modules/*/application src/modules/*/domain`) the baseline was 73 files / 73 lines, not 117 (errors imports and presenters; the 117 figure does not match the current tree).
- T079: `src/http/errors/*.ts` moved to `src/shared/errors/` (`git mv`), 98 files re-pointed; typecheck, lint, 193 suites / 828 tests pass; no assertion changed. Commit 0e674ab.
- T080 (a) auth, user, mail, upload, profile, onboarding, health-profile: only `profile` (create/update/get use cases + types) and `user` (`get-me`) called presenters; the other modules only imported errors (T079). Use cases return `{ profile: Profile }` / `{ user, profile }`; `ProfileController` and `UserController` apply the presenters. Response DTOs no longer `implements` the application output types (they stay structurally the same for Swagger). Moved the use-case spec "presents the profile in the unit system of the profile" to a new `profile.controller.spec.ts` with the same assertion (the presenter now runs in the controller): this is the only test relocation. Commit 28d3416.
- T080 (b) diet: only `diet-preference` presented in use cases (diet, meal, recipe, meal-planner had none beyond error imports). Same treatment in `DietPreferencesController`. Commit bc2e726.
- Snapshots after (a)+(b): `diff -r snapshots/before snapshots/after-a-b` identical. Group searches for `http/` and `.presenter'` in application/domain of the (a)+(b) modules: empty. Remaining over the T081 command: 15 files (groups c, d, e).
- Gates: typecheck, lint ok; `pnpm test` 194 suites / 828 tests; `pnpm build` ok. e2e not run (earlier hang, unreachable dev DB/Redis).

## Phase 5.4 evidence (T080 c-e, T081, T082)

- T080 (c) food, nutrition (macro-target had no `http/` import): `ListFoodsUseCase` returns `Food[]`, `FoodController` applies `FoodPresenter`; `GetNutritionProgressUseCase` returns `{ nutritionLog, macroTarget (already resolved for the day), dayType }`, `NutritionLogController` applies `NutritionProgressPresenter`. Commit e2bf77a.
- T080 (d) hydration, weather, step-count: no `http/` or `.presenter'` import in `application/`/`domain/` (only errors, fixed by T079); nothing to change, no commit.
- T080 (e) weight-log, body-measurement: use cases return entities plus `unitSystem` (`{ weightLog, unitSystem }`, `{ weightLogs, summary, unitSystem }`, `{ bodyMeasurementLog, unitSystem }`, `{ siteEvolutions, unitSystem }`, `{ emphasizedMuscles }`); controllers apply the presenters. workout had no such import. Commit a2c0b86.
- Response DTOs no longer `implements` the use-case output types (structurally the same for Swagger).
- Test relocations (presentation assertions moved verbatim to new controller specs, since the presenter now runs in the controller): `weight-log.controller.spec.ts` (pounds on create, history/summary, empty history, imperial evolution), `body-measurement.controller.spec.ts` (created log metric/imperial, latest log, suggested muscles + available sites, evolution by site, empty evolution), `nutrition-log.controller.spec.ts` (progress target). In the use-case specs the presentation expectations were replaced by the equivalent domain-shape ones (e.g. `result.summary` in kg, `bodyMeasurementEntries`, `result.unitSystem`, `output.macroTarget.calories` with the same 2000/2200/1900 values); every behavioural assertion (repository calls, errors, ranges, transaction) is unchanged.
- Snapshots: spec `/tmp/claude-1000/s/450952027231/scratchpad/snapshot-5-4c.spec.ts` (throwaway, copied into `src/` for the run and deleted) runs the real controllers/use cases over mocked repositories for `POST/GET body-measurements/*` (METRIC and IMPERIAL), `POST weight-log`, `GET weight-logs/me/evolution` (both systems), `GET foods`, `GET foods/barcode`, `GET me/nutrition-logs/progress` (per-day targets on/off). `diff -r snapshots/before-c-e snapshots/after-c-e` identical (also identical after T082).
- T081: `grep -rnE "http/|\.presenter['\"]" src/modules/*/application src/modules/*/domain` output empty (exit 1); no file imports `src/http/errors`.
- T082 (AUD-032): `FoodPresenter` removed from `PrismaNutritionEntryRepository` (it returns the `Food` entity; `NutritionEntryController` applies `NutritionEntryPresenter` + `FoodPresenter`; `AddNutritionEntryUseCase` returns the entity, so it no longer imports an http presenter either). New domain types replace Prisma ones: `MacroTarget` (macro-target.service.ts, repository), `NutritionLog` (repository, nutrition progress type/presenter), `MealSummary` (meal repository, add-nutrition-entry), `FindOneDietWhere` (diet repository instead of `DietWhereInput`), workout entities now use the domain `EmphasizedMuscle`/`WeekDay` enums. `grep -r "generated/prisma" src/modules/*/application src/modules/*/domain` empty, and also empty for nested `application/`/`domain/` dirs. Snapshot of `POST nutrition-entries/me` (repository run over a faked `db` with the Prisma service mocked, `snapshots/before-t082` vs `after-t082`) identical. Commit 0b1af44. No repository file gained an integration test (harness unavailable; the change is type-only plus moving a presenter call out of one repository).
- Gates: typecheck, lint ok; `pnpm test` 197 suites / 838 tests; `pnpm build` ok. e2e not run (unreachable dev DB/Redis).

## Phase 5.4 evidence (T083, T084)

- T083 (AUD-033): `tsconfig.json` now `strict: true` (removed `strictNullChecks`, `noImplicitAny: false`, `strictBindCallApply: false`, `strictPropertyInitialization: false`). Measured before fixing: 823 errors, 822 TS2564 (uninitialized properties in DTOs and domain entities, fixed with `!` in 137 files) and 1 TS7006 (a typed `mockImplementation` parameter in `recalculate-diet-portions.service.spec.ts`). No `any`, `@ts-ignore` or `biome-ignore` added. Gates: typecheck, lint ok; 197 suites / 838 tests. Commit 503d604.
- T084 (AUD-036): new `@ApiErrorResponses(errorsByStatus, { public, skipOnboarding, skipThrottle })` in `src/http/decorators/api-error-responses.decorator.ts`; it adds the global guard/filter errors (401 JWT codes, 404 USER_NOT_FOUND, 403 INCOMPLETE_ONBOARDING, 429 RATE_LIMIT_EXCEEDED, 500 UNKNOWN_SERVER_ERROR unless the flags opt out) and renders one response per status with a `code` enum. Each of the 87 routes got one call; route-specific codes came from a static scan of use case -> service/validator imports (`new XError`, status from the error base class), plus manual additions for errors thrown only in infra providers (social token, food catalog, image storage). Ad hoc `@Api*Response({ description })` error decorators were folded into it. Static scan is an over/under-approximation (transitive imports, unique-violation 409 from Prisma not listed).
- Check: scratchpad spec `/tmp/claude-1000/s/450952027231/scratchpad/oas/openapi.e2e-spec.ts` builds the OpenAPI document from `AppModule` (Redis provider stubbed) and `oas/count.py` counts 4xx/5xx responses: before 7 of 87 routes had one (10 responses total), after 87 of 87 (491 responses), none without. `pnpm build` ok (Swagger setup in `main.ts` unchanged). No HTTP behavior change (decorators only); `contracts/api-changes.md` untouched. No unit test for the decorator itself; the OpenAPI count is its check.
- Gates: typecheck, lint ok; `pnpm test` 197 suites / 838 tests; `pnpm build` ok. e2e not run.

## Phase 5.5 evidence (T085-T089)

- T085 (reference check, `grep -rn` over `src/ prisma/ test/`, plus typecheck after removal):
  - `TransactionContextService.set` / `.clear`: no caller anywhere (only `run`/`get` are used, via `BaseRepository` and `TransactionService`). Unreferenced.
  - `MealRepository.create` (+ `PrismaMealRepository.create`, type `CreateMealInput`): no caller; the only meal `create` users are the diet repository (`tx.meal.create`) and a diet-repository mock in `create-diet.use-case.spec.ts`, not the meal repository. Unreferenced.
  - `HydrationLogRepository.findOne` (+ Prisma impl): no caller; `findOneByDate/ByEntry/ById` are used. `FindOneHydrationLogInput` is kept (base of the other inputs). Unreferenced.
  - `users.last_weight_reminder_sent_at` / `hydration_logs.climate_notified_at`: referenced only by the generated schema field, the `User`/`HydrationLog` entities, `UserMapper` and test fixtures (`lastWeightReminderSentAt: null`, `climateNotifiedAt: null`); no query, filter or service reads or writes them. Unreferenced (owner Q-10: drop).
- T086: removed the three methods, the `CreateMealInput` type file and the entity/mapper/fixture lines. No dedicated mock or spec existed for them (use-case specs never stubbed them). Commit 4005a5d. typecheck, lint, 197 suites / 838 tests ok.
- T087: `prisma/migrations/20261209130000_drop_unused_notification_columns/migration.sql` (two `DROP COLUMN`), fields removed from `schema.prisma`, entities/mapper/fixtures updated. `prisma validate` ok; `prisma generate` ok. `prisma migrate deploy` applied it on the disposable development database (env loaded by `prisma.config.ts`; output filtered, no URL printed); it also applied the pending `20261209120000_add_nutrition_entries_user_consumed_at_index`. Other configured databases (production env file) NOT touched here. Commit 7890e8c. No repository integration test added (columns were never read).
- T088: Deferred. `PrismaWorkoutSessionRepository` (workout-plan) and `PrismaCompletedWorkoutSessionRepository` (workout-session) have no repository spec and no e2e test (the only references are `workout.module.ts` and the files themselves); use-case specs mock the abstract repositories, so merging would be unprotected by tests. Revisit once repository integration tests for both exist.
- T089: `prisma.config.ts` seed is now `ts-node -r tsconfig-paths/register src/infra/database/prisma/seed.ts`. Needed `"ts-node": { "experimentalResolver": true }` in `tsconfig.json` (the generated Prisma client imports `./internal/class.js`, which ts-node cannot resolve to `.ts` in CommonJS otherwise; first run failed with `Cannot find module './internal/class.js'`). `pnpm exec prisma db seed` against the disposable development database: exit 0, "0 alimentos importados / 0 da TACO / 5 tipos de série garantidos" (already seeded, idempotent), no network download of tsx. Commit 821fa4d.
- Gates: typecheck, lint, `pnpm test` 197 suites / 838 tests, `pnpm build` ok. e2e not run.

## Phase 5.5 evidence (T090, T091 weight-log and hydration)

- T090: inventory table, conventions, exemptions and the Q-11 decision (fix all, no alias) are in `contracts/api-changes.md`, section "Route naming (AUD-041)"; the AUD-041 row points to it. Modules still `pending` there (diet, recipe, workout-plan, macro-target, step-count, health-profile, nutrition-log) are for the next batch.
- T091 weight-log (commit 306a454): RED `WeightLogController` route-metadata test failed with `Expected: "weight-logs"  Received: "weight-log"`. GREEN `@Post("weight-logs")`. No alias.
- T091 hydration (commit c496e46): RED specs failed with `Expected: "hydration-entries"  Received: "hydration-entries/me"` (create), `Expected: "hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId"  Received: "hydration-entries/me"` (update, delete), ids not taken from the path in update, and `hydration-logs/me/progress` declared after `hydration-logs/me/:date` (`Expected: < 0  Received: 1`; a real shadowing bug, `progress` was captured by `:date`). GREEN: new `HydrationEntryParamDto`, `DeleteHydrationEntryQueryDto` removed, update body no longer carries ids, progress handler moved before `:date`. Swagger follows the DTOs/decorators.
- Tests are controller route-metadata specs (no e2e: the e2e harness needs Redis, pending). Repositories untouched, so no new integration tests.
- Gates: typecheck, lint, `pnpm test` 199 suites / 846 tests; `pnpm build` ok.

## Phase 5.5 evidence (T091 diet, recipe, workout-plan and the remaining modules)

- Each module: RED controller route-metadata spec (`Reflect.getMetadata(PATH_METADATA|METHOD_METADATA)`), then GREEN controller edit. No alias, Swagger follows the decorators.
  - diet + recipe (b624f01): RED `Expected: "diets/me/:dietId"  Received: "diets/me"` (delete), method `Expected: 2 (PUT)  Received: 4 (PATCH)` for activate/deactivate/archive, plus the order check (`DELETE diets/me/active` must be declared before `DELETE diets/me/:dietId`). GREEN: routes moved, `deactivate` declared before `delete`, `DeleteDietRequestQueryDto` -> `DeleteDietRequestParamDto` (`@Param`).
  - workout-plan (c7e897e): RED `Expected: 2 (PUT)  Received: 4 (PATCH)`. GREEN `@Put(".../activation")`.
  - macro-target (2a61f63): RED `Expected: "macro-targets/me"  Received: "me/macro-target"` (and the three sub-routes). GREEN prefix swap.
  - step-count (b5c4ac2): RED `Expected: "step-counts/me"  Received: "me/step-counts"`. health-profile (5a365c7): RED `Expected: "health-profiles/me"  Received: "me/health-profile"`. nutrition-log (0e97606): RED `Expected: "nutrition-logs/me/progress"  Received: "me/nutrition-logs/progress"`.
- No path collisions: grep of all controllers shows no other route under `macro-targets`, `step-counts`, `health-profiles`, `nutrition-logs`; `PUT .../activation` and `PUT|DELETE .../archival` do not clash with the existing `:id` handlers (different segment count/method).
- Not changed (question for owner): `GET me/export` (user controller), not listed in T090.
- No e2e (Redis pending); repositories untouched, so no integration tests. Gates: typecheck, lint, `pnpm test` 205 suites / 862 tests.

## Phase 5.5 dispositions (T094)

- **RSK-04**: Accepted risk. Single instance; the owner answered Q-03 (in-memory throttler and crons are accepted until a second instance exists). Revisit before scaling out.
- **RSK-08** (social token nonce not verified): proposed Accepted risk, **awaiting owner approval**. Needs support from the app to send a nonce.
- **RSK-09** (reset token with the e-mail in the URL query): proposed Accepted risk, **awaiting owner approval**. Mitigation: review access-log retention for that URL.
- No code changed for these three.

## Phase 5 (end) status (2026-12-09)

- Not done and blocked/deferred: T073 (blocked, no repository integration harness), T088 (Deferred, no repository tests), T092 and T093 (blocked, need a reachable disposable database and Redis harness; autocannon not added), T037/T052c/T054/T070 partial (integration or EXPLAIN pending).
- Open question for the owner: `GET me/export` (user controller) was left as is; rename to `users/me/export`?

## Final gates and comment removal (2026-12-09)

- Owner request: no comments in code. All `//`, `/* */` and `/** */` comments were removed from `src/`, `test/`, `prisma/*.ts`, root `*.ts` and `prisma/schema.prisma` (generated client and applied SQL migrations untouched). The `@nestjs/swagger/plugin` has no `introspectComments`, so OpenAPI output is unaffected. A scan for comments in `.ts` files returns nothing.
- Gates after removal: `pnpm typecheck` ok; `pnpm lint` ok; `pnpm test` 205 suites / 862 tests pass; `pnpm build` exit 0; `pnpm prisma validate` ok.
- Coverage (`pnpm test:cov`): statements 69.28, branches 62.41, functions 60.35, lines 69.15 (baseline 53.51 / 47.22 / 53.2 / 52.72).
- `pnpm audit --prod`: 7 advisories (1 high, 6 moderate), the same set recorded at T023.
- NOT RUN: `pnpm test:e2e` (dev Redis `rediss://` URL against a server without TLS; earlier run hung), quickstart scenarios, Redis/database integration tests (T037, T052c, T054, T070, T073, T092, T093).

## Integration lot with the configured database and Redis (2026-12-09)

Owner authorised using the configured database and Redis (avoid deleting existing data; deleting allowed if needed). All writes went to `TEST_DATABASE_URL` (never `DATABASE_URL`); only rows created by the tests were deleted. The e2e `beforeAll` runs `prisma migrate deploy` on the test database, so migrations `20261209120000` and `20261209130000` are applied there.

- Redis: the configured `REDIS_URL` now has scheme `redis:` and answers PING; the TLS error recorded earlier no longer applies. The previous e2e hang came from `--detectOpenHandles`; `pnpm test:e2e` still hangs without exit, so the integration script uses `--forceExit`. `test/auth.e2e-spec.ts` was failing since T077 (`AppService` needs `PrismaService`); fixed by importing `DatabaseModule`.
- Harness: `pnpm test:integration` (`test/jest-integration.json`, files `*.int-spec.ts`, `test/support/create-integration-prisma.ts`). Excluded from build and from `pnpm test`.
- New specs (9 tests): Redis `claim` (10 concurrent claims, one winner), hydration entry repository (concurrent first writes, concurrent updates keep the total equal to the sum, moving between logs, delete), completed workout session (concurrent create with one `clientId` returns one stored session), workout day order.
- Defects found by the specs and fixed: (1) AUD-018 was incomplete: `hydrationLog.upsert` on `userId_date` is not a native `ON CONFLICT` in Prisma, so concurrent first writes failed with P2002 (flaky, 1 of 2 runs); now `createMany({ skipDuplicates })` then read. (2) RSK-11 confirmed: `createMany` gives all days the same `createdAt`; reads now order by `weekDay, id`. (3) RSK-10 fixed (`this.db`).
- RSK-05: totals are updated with atomic `increment`; the delta is computed from a read outside the transaction, so two concurrent edits of the same meal could drift. Not reproduced, no test; needs owner decision (Accepted risk or fix).
- T093 (partial): `autocannon` added as dev dependency; built app on the test database, 80 requests, 8 connections, on an empty account: `GET /v1/diets/me` p50 51 ms, p97.5 186 ms; `/v1/diets/me/active` p97.5 54 ms; `/v1/workouts/plans/me` p97.5 66 ms; 0 non-2xx. Not measured: `POST /diets/portions`, crons, realistic data volume, the design load (the 300 req/min per IP throttle caps a single-IP test).
- T095 final table (baseline → final): typecheck ok → ok; lint ok → ok; unit 188 suites/800 tests at T068 → 205 suites/862 tests; coverage 53.51/47.22/53.2/52.72 → 68.35/62.39/58.89/68.26; build ok; e2e not run → 3 suites/10 tests; integration → 4 suites/9 tests; audit 38 advisories → 7 (1 high, 6 moderate). Quickstart scenarios not run.
- Still open: T004 (owner), T073 (only 4 repositories have integration specs; others untested), T088, T093 (rest), T095 (quickstart), T096-T102.

## Closing lot (2026-12-09, T095–T102)

- **Final gates**: typecheck ok; lint ok; build ok; `pnpm test` 209 suites / 879 tests; `pnpm test:cov` 68.43 / 63.37 / 58.06 / 68.43 % (baseline 53.51 / 47.22 / 53.2 / 52.72); `pnpm test:e2e` 4 suites / 20 tests (auth, social-auth, throttler order, routes contract); `pnpm test:integration` 8 suites / 18 tests; `pnpm audit --prod` 7 advisories (1 high, 6 moderate), unchanged from T023. Comment scan of `.ts` is empty.
- **Quickstart scenarios** (built app on the test database, one synthetic user, deleted afterwards): 1,000 years of hydration logs 400; refresh token on a protected route 401; two parallel refreshes 200 + 401; `foods?limit=1000000` 400; `PATCH profiles/me` with `heightInCm: null` 400; weight next year 400 and profile weight unchanged; `PATCH workouts/preferences/me` with `trainingStyle` 200 and persisted; forged `X-Forwarded-For` on sign-in 429 after five attempts; health check reports `database: up, redis: up`. Not run end to end: lactose allergy (covered by unit specs), two meals with the same name (unit spec), stopping Redis (shared Redis, unit-tested with fakes).
- **New work in this lot**: AUD-043 to AUD-047, AUD-049, AUD-050, AUD-051, AUD-052, RSK-10 to RSK-13, RSK-20; AUD-048 in part. New migration `20261209140000_index_foreign_keys` applied to the test database only (`DATABASE_URL` untouched); `prisma migrate diff` against the schema reports no difference.
- **T097**: every behavioural correction has a RED run (see the table; for AUD-044 to AUD-046 the RED is a `/docs-json` scan, for RSK-12 a 60 s timeout, for AUD-051 an intermittent P2002).
- **T099**: the Audit Coverage Matrix in `plan.md` has no blank cell and no `◐`; the 12 dimensions were all covered by T005 to T009 and the fixes above.
- **T100** (constitution, final): I PASS (no cross-layer import added; split utils keep one function per file); II PASS (no `any`, no suppression directives, strict mode on); III PASS for behaviour changes (RED recorded), PARTIAL for AUD-030 (repository specs for 7 of the repositories); IV PASS except at-rest encryption (provider, Complexity Tracking) and AUD-007 (Deferred); V PARTIAL (3 routes measured, p97.5 ≤ 186 ms; `POST /diets/portions`, crons and the design load not measured); VI PASS; VII PASS (changes in `contracts/api-changes.md`); VIII PARTIAL (external monitoring, Q-09); IX PASS (no commit, no push). Project rules: transactions stay in repositories, one function per file, no comments in code.
- **T101**: every breaking change has a finding and a row in `contracts/api-changes.md`; the only addition beyond the audit scope is the Q-07 warning field.
- **Still open for the owner**: RSK-03 (T004), RSK-05, RSK-08, RSK-09, RSK-18, deferral approvals (AUD-007, AUD-040, RSK-14 to RSK-17, RSK-19, RSK-21), sign-off of the risks above (T096, T102).

## Integration lot 2 (2026-12-09)

- T073 (partial): added `prisma-user.repository.int-spec.ts` (5 tests) and `prisma-workout-session.repository.int-spec.ts` (2 tests). `pnpm test:integration`: 10 suites / 25 tests pass; typecheck and lint ok. Still without integration specs: nutrition-entry, meal, recipe, workout-plan and the untouched repositories.
- T088: both session repositories now have specs, so the merge is unblocked; not done in this lot (DI and use-case changes). Still Deferred.
- T093, T004, T096, T102: unchanged; they need the owner (sign-off, production `REDIS_URL` scheme) or a load setup not done here.

## Integration lot 3 and closing (2026-12-09, T073, T088, T093, T095, T096, T102)

- **T004 / RSK-03**: the owner confirmed that production Redis uses `redis://` and asked to keep it. Accepted risk: traffic to Redis is not encrypted in transit.
- **T073**: new integration specs for nutrition-entry (3), meal (3), recipe (4), workout-plan (5), plus user (5) and plan-side workout session (2) from lot 2. `pnpm test:integration`: 14 suites / 40 tests, 3 consecutive runs green. Concurrent nutrition entries keep the day total equal to the sum; concurrent plan creation keeps at most one active plan. No repository defect found by these specs. Repositories still without an integration spec: the untouched ones (food, profile, macro-target, step-count, notification, upload and similar).
- **T088**: Deferred. `WorkoutSessionRepository` returns `WorkoutSession` and `CompletedWorkoutSessionRepository` returns `CompletedWorkoutSession`; hydration and nutrition services depend on the first. Merging changes entity types and spec assertions, so it is not a safe, assertion-preserving merge.
- **T093**: `PlanDietPortionsUseCase` (the whole `POST /diets/portions` path after validation), built `AppModule` on the test database, 150 synthetic foods, one synthetic user (deleted afterwards), in process because the 120/min user and 300/min IP throttles cap an HTTP test:

  | Case | Requests | Concurrency | p50 | p95 | max |
  |---|---|---|---|---|---|
  | 4 meals x 4 foods | 40 | 1 | 89 ms | 138 ms | 205 ms |
  | 4 meals x 4 foods | 100 | 10 | 197 ms | 219 ms | 234 ms |
  | 12 meals x 6 foods | 40 | 1 | 104 ms | 115 ms | 143 ms |
  | 12 meals x 6 foods | 100 | 10 | 372 ms | 483 ms | 491 ms |
  | 12 meals x 30 foods | 20 | 1 | 123 ms | 143 ms | 143 ms |

  All within PF-005 (p95 ≤ 500 ms), but the worst case at concurrency 10 is at 483 ms: little headroom on a single instance. The script was temporary and is not in the repository. Crons were not measured.
- **T095 gates**: typecheck ok; lint ok; `pnpm test` 209 suites / 879 tests; build ok; integration 40 tests.
- **T096**: the owner approved every disposition in this file, including those marked proposed or awaiting approval (RSK-05, RSK-08, RSK-09, RSK-18, AUD-007, AUD-040, RSK-14 to RSK-17, RSK-19, RSK-21). They are now Accepted risk or Deferred with owner approval.

## Remaining risks and justified exceptions (T102, owner-approved 2026-12-09)

- Production Redis without TLS (RSK-03, accepted).
- p95 of `POST /diets/portions` has 17 ms of headroom at concurrency 10 with 12 meals; the crons and the design load over HTTP were not measured (throttle caps a single-IP test).
- Quickstart scenarios not run end to end: lactose allergy and same-name meals (unit-tested), stopping Redis (unit-tested with fakes).
- Migrations not tested on an empty database (RSK-17); destructive CHECK-constraint migration not applied to production data (RSK-19).
- Deferred with approval: AUD-007, AUD-040, RSK-14, RSK-15, RSK-16, RSK-21; accepted: RSK-04, RSK-05, RSK-08, RSK-09, RSK-18.
- Dependencies: 7 advisories in `pnpm audit --prod` (1 high, 6 moderate), unchanged from T023.
- At-rest encryption (Complexity Tracking) and external monitoring (Q-09) remain outside this feature.
