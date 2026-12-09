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
| AUD-007 | | | |
| AUD-008 | expected [401,401,401,401,401,429,429], received 401 at the end (no IP throttling before auth) | `test/throttler-order.e2e-spec.ts` 2 passed; e2e 3 suites / 10 tests passed | Fixed `34064bd`; limit 300/min per IP needs owner sign-off |
| AUD-009 | claim tests failed (provider had no `claim`); concurrency tests expected 1 success, got 0 (mock-level RED: the mocked `claim` was missing) | `pnpm jest src/modules/auth` 77 passed; Redis integration test NOT done (see below) | Fixed `77b2ed6`; integration proof pending |
| AUD-010 | mail awaited (promise pending); mailer failure thrown | `pnpm jest forgot-password.use-case` 5 passed | Fixed `e50e41c` |
| AUD-011 | 4 tests: foreign/external image URL accepted in diet and add-meal-recipe | `pnpm jest src/modules/diet` 147 passed | Fixed `f739d10` |
| AUD-012 | signout with another user's token: promise resolved instead of rejected | auth specs 78 passed | Fixed `9a74b15` |
| AUD-013 | 3 of 4: 73-byte password, 40×'é' (84 bytes) and 101-char name produced no validation error | auth specs 82 passed | Fixed `2f442d5` |
| AUD-014 | use-case tests accepted weight -50 / 1200 lb; create-profile spec showed value accepted | `pnpm jest src/modules/profile src/modules/onboarding` 31 passed; validator specs written with the validators (no separate RED); DTO-level language/locale not covered over HTTP | Fixed `1800e14` |
| AUD-015 | 12 profile + 16 other DTO tests: no error for null on non-nullable field | full suite green after each commit | Fixed `3b2f9c2`, `5728ec4`, `c4280b3`, `b859e13`, `324cfa8` |
| AUD-016 | | | |
| AUD-017 | | | |
| AUD-018 | | | |
| AUD-019 | | | |
| AUD-020 | | | |
| AUD-021 | | | |
| AUD-022 | `execute` called without trainingStyle/weeklyCardioMinutes (also null) | `pnpm jest src/modules/workout/workout-preference` 18 passed | Fixed `09a002e` |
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
| RSK-01 | `clearPassword` never called on social link of a password user | `pnpm jest src/modules/auth src/modules/user` 77 passed; revocation through `passwordChangedAt` | Confirmed, fixed `094b053` |
| RSK-02 | 4 tests: foreign cover URL accepted by workout plan create/update | `pnpm jest src/modules/workout` 107 passed; new orphan-cron SQL NOT executed against a database | Confirmed, fixed `8d03c1d`; SQL unverified |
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
