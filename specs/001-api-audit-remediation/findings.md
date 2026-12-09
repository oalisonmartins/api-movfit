# Audit Findings Register: Movfit API

**Audit date**: 2026-12-09 | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

**Status**: awaiting the owner review required by FR-008. No application code was changed.

**Evidence types**: `R` reproduced by running code (no database or network); `I` code or configuration
inspection (deterministic from the source); `T` tool output.

**Dimensions** are the numbers of FR-002 (1 architecture, 2 business rules, 3 bugs, 4 security,
5 data integrity, 6 HTTP/docs, 7 types/validation/errors, 8 duplication/deps, 9 performance, 10 tests,
11 operations, 12 naming).

Paths are relative to `src/` unless they start with another folder.

## Summary

| Class | Critical | High | Medium | Low | Total |
|---|---|---|---|---|---|
| Confirmed defect (AUD) | 1 | 9 | 26 | 14 | 50 |
| Potential risk (RSK) | 0 | 2 | 10 | 9 | 21 |
| Improvement opportunity (IMP) | - | - | - | - | 6 |

## Confirmed defects

### Phase 1: security and abuse

#### AUD-001 · Critical · dim 3, 4, 5, 9 · `R`
**Unbounded hydration date range writes one row per requested day**
- **Where**: `modules/hydration/` (`get-hydration-logs`, `get-hydration-entries`, `hydration-log.service.ts`), `shared/utils/list-calendar-days.util.ts`
- **Evidence / root cause**: the query DTO accepts `from=1000-01-01&to=3000-01-01`; `listCalendarDays` has no cap (46,364 days from 1900 to today); `findOrCreateMany` inserts every missing day.
- **Impact**: one authenticated user can insert hundreds of thousands of rows per request and exhaust the database (outage, polluted history).
- **Correction**: reject ranges above a maximum and outside a sane window, reusing the rule of workout sessions (max 366 days). Do not persist days outside the window.
- **Dependencies / risk**: limit values need Q-06; the app must not request longer ranges.
- **Acceptance**: a range above the limit returns 400 with a stable code and creates no row; a valid range behaves as today.

#### AUD-002 · High · dim 4 · `I`
**Access and refresh tokens are interchangeable**
- **Where**: `modules/auth/infra/providers/jwt-token-generator.provider.ts`, `jwt.strategy.ts`, `refresh-tokens.use-case.ts`
- **Evidence / root cause**: both tokens are signed identically except for TTL; consumers only check `purpose`.
- **Impact**: a 30-day refresh token works as an access token; an access token is accepted by `/auth/refresh`.
- **Correction**: add a token-type claim and require the expected type in the strategy, refresh and signout.
- **Dependencies / risk**: tokens issued before the change become invalid (acceptable: nothing in production).
- **Acceptance**: each token is rejected with 401 where the other type is expected.

#### AUD-003 · High · dim 4, 11 · `I` + Fastify 5 docs
**`trustProxy: true` lets clients choose their own IP**
- **Where**: `main.ts`, `.env.production` (`TRUST_PROXY=true`)
- **Evidence / root cause**: `true` trusts every hop, so `request.ip` comes from client-supplied `X-Forwarded-For`; the throttler keys public routes by IP.
- **Impact**: sign-in, sign-up and forgot-password rate limits can be bypassed (brute force).
- **Correction**: configure the trusted proxy IP/CIDR list (hop counts are disabled in Fastify 5).
- **Dependencies / risk**: needs Q-03. A wrong value makes every client share the proxy IP.
- **Acceptance**: a forged header from an untrusted peer does not change the throttling key.

#### AUD-004 · High · dim 4, 7, 9 · `R`
**Food listing accepts any `limit` and `offset`**
- **Where**: `modules/food/http/dtos/list-foods.dto.ts`, `list-foods.use-case.ts`
- **Evidence / root cause**: `limit=1000000&offset=-1` passes validation; both reach raw SQL and `limit` reaches the USDA request.
- **Impact**: whole-catalog downloads, database errors as 500, external quota consumption.
- **Correction**: `@Min`/`@Max` on both.
- **Risk**: app page size must fit the maximum.
- **Acceptance**: negative or oversized values return 400; default behavior unchanged.

#### AUD-005 · High · dim 2, 3 · `R`
**Common allergy labels are silently ignored by the meal planner**
- **Where**: `modules/diet/meal-planner/application/utils/resolve-excluded-food-tags.util.ts`
- **Evidence / root cause**: allergies "lactose", "intolerância à lactose", "crustáceos", "amêndoas", "avelã" produce no excluded tag. Free text is matched against a short term list; lactose is only read from `restrictions`.
- **Impact**: the planner can suggest foods the user declared they cannot eat (health risk).
- **Correction**: complete the term tables (pt/en/es) and apply restriction rules to allergies too.
- **Dependencies / risk**: unknown labels still need a policy (Q-07). Over-matching hides valid foods.
- **Acceptance**: a table test with the listed labels and their en/es equivalents yields the expected tags.

#### AUD-006 · High · dim 8 · `T`
**Production dependencies with known vulnerabilities**
- **Where**: `package.json`, `pnpm-lock.yaml`
- **Evidence**: `pnpm audit --prod`: 38 advisories (1 critical, 22 high). Packages: `cross-spawn` (via `cross-env`, wrongly listed in `dependencies`), `@nestjs/platform-fastify`, `fastify`, `find-my-way`, `fast-uri`, `@fastify/static`, `js-yaml`, `brace-expansion`. Exploitability in this app was not assessed.
- **Correction**: move `cross-env` to `devDependencies`; update within current majors (`platform-fastify` ≥ 11.2.4, `fastify` ≥ 5.12.2).
- **Risk**: behavior changes in the HTTP layer; Fastify 5.12 changed `trustProxy` (see AUD-003).
- **Acceptance**: no critical or high advisory remains, or each remaining one has a recorded disposition; all gates pass.

#### AUD-007 · High · dim 4, 11 · `I`
**Development and production share database, Redis and JWT secret**
- **Where**: `.env.development`, `.env.production` (values not reproduced here)
- **Impact**: local work changes production data; a development token is valid in production.
- **Correction**: separate secret now; separate database and Redis.
- **Dependencies**: new services and secrets are the owner's to create (Q-02).
- **Acceptance**: the three values differ between environments.

#### AUD-008 · Medium · dim 4, 9 · `I`
**Requests with an invalid token are never rate limited**
- **Where**: `app.module.ts` guard order (`JwtAuthGuard` → `OnboardingGuard` → `AppThrottlerGuard`)
- **Evidence / root cause**: authentication throws before the throttler runs; onboarding queries the database before it.
- **Correction**: an IP-keyed limit that runs before authentication, keeping the per-user limit after it.
- **Risk**: shared NAT users; depends on AUD-003.
- **Acceptance**: repeated invalid-token requests end in 429.

#### AUD-009 · Medium · dim 4, 7 · `I`
**Single-use tokens can be used twice concurrently**
- **Where**: `refresh-tokens.use-case.ts`, `reset-password.use-case.ts`, `redis-token-blacklist.provider.ts`
- **Root cause**: `has()` followed by `add()` is not atomic.
- **Correction**: one atomic "claim" operation (set-if-absent) in the blacklist contract.
- **Risk**: an app that retries a refresh in parallel now gets 401 on the second call.
- **Acceptance**: of two concurrent uses exactly one succeeds.

#### AUD-010 · Medium · dim 4 · `I`
**Forgot-password reveals which e-mails exist**
- **Where**: `forgot-password.use-case.ts`
- **Root cause**: mail is sent synchronously only for existing users, so timing and SMTP failures differ. Timing was not measured.
- **Correction**: dispatch without awaiting, logging failures.
- **Risk**: mail errors are no longer visible to the caller.
- **Acceptance**: existing and unknown e-mails get the same status without waiting for the mail provider.

#### AUD-011 · Medium · dim 2, 4 · `I`
**Inline recipes skip the image ownership check**
- **Where**: `diet-meals.service.ts`, `add-meal-recipe.use-case.ts` (validator only called in `create-recipe` and `update-recipe`)
- **Impact**: any external URL or another user's image can be stored as a recipe cover.
- **Correction**: call `assertUploadedImageBelongsToUser` in both paths.
- **Risk**: clients sending external URLs start receiving 400.
- **Acceptance**: diet create/update and add-meal-recipe return `UPLOADED_IMAGE_NOT_OWNED` for a foreign URL.

#### AUD-012 · Low · dim 4 · `I`
**Sign-out does not check token ownership**
- **Where**: `signout.use-case.ts`
- **Correction / acceptance**: tokens whose subject differs from the authenticated user are rejected and not blacklisted.

#### AUD-013 · Low · dim 4, 7 · `I`
**Password and name have no maximum length**
- **Where**: `is-valid-strong-password.decorator.ts`, signup DTO
- **Root cause**: bcrypt ignores everything after 72 bytes.
- **Correction / acceptance**: passwords over 72 bytes and oversized names return 400.

### Phase 2: data integrity

#### AUD-014 · High · dim 2, 5, 7 · `R`
**Profile numbers and dates have no range**
- **Where**: `modules/profile/http/dtos/`, onboarding DTOs
- **Evidence**: `currentWeight: -50`, `birthDate: "2090-01-01"` are accepted; `language`/`locale` are free strings.
- **Impact**: negative age and weight produce meaningless calorie and water targets.
- **Correction**: metric-range validators in the use case (house rule: unit-dependent ranges live there).
- **Dependencies**: limits need Q-06. Existing out-of-range rows are not rewritten.
- **Acceptance**: out-of-range values return 400 on profile create, update and onboarding.

#### AUD-015 · High · dim 3, 5, 7 · `R` (acceptance) + `I` (effect)
**`null` passes `@IsOptional` on non-nullable PATCH fields**
- **Where**: PATCH DTOs (profile confirmed; review every `Update*RequestDto`)
- **Evidence**: `{"height": null, "goal": null}` is accepted; `toCentimeters(null)` stores 0, `goal: null` fails in Prisma with 500.
- **Correction**: reject `null` where the column is not nullable (`@ValidateIf(v => v !== undefined)`).
- **Risk**: fields documented as clearable with `null` must keep accepting it.
- **Acceptance**: per PATCH DTO, `null` on a non-nullable field returns 400.

#### AUD-016 · Medium · dim 2, 5 · `R`
**Weight and body measurements accept future dates; weight has no ceiling**
- **Where**: `modules/weight-log/`, `modules/body-measurement/`
- **Impact**: a 2090 entry becomes "latest" forever and overwrites `profile.currentWeightInKg`.
- **Correction**: reject dates after today in the user's time zone; add a maximum weight (Q-06).
- **Acceptance**: future date and absurd weight return 400; profile weight unchanged.

#### AUD-017 · Medium · dim 3, 5, 6 · `I` + `T`
**Unique-constraint violations surface as 500**
- **Where**: global filter; no `P2002` handling exists anywhere in `src/`
- **Evidence**: deterministic case: two meals with the same name and different times (`@@unique([dietId, name])`, only times are checked). Concurrent cases: sign-up, session `clientId`, preference/profile creation, active diet/plan, meal recipe.
- **Correction**: a domain error for duplicate meal names; map `P2002` to 409 once, in infrastructure; session sync returns the stored session on `clientId` conflict.
- **Risk**: the mapper must not hide real bugs; log the constraint name.
- **Acceptance**: duplicate meal names return 400/409 with a code; concurrent session sync returns the same session twice.

#### AUD-018 · Medium · dim 5, 7 · `I`
**Hydration totals can drift and first-write of a day can collide**
- **Where**: `update-hydration-entry.use-case.ts`, `hydration-log.service.ts` (also used by the climate cron)
- **Root cause**: previous amount read outside the transaction; find-then-create instead of upsert. Future `consumedAt` and any amount are accepted.
- **Correction**: read and update inside the repository transaction; `createMany({ skipDuplicates })`/upsert; bound amount and time (Q-06).
- **Acceptance**: total equals the sum of entries after concurrent updates; concurrent first writes both succeed.

#### AUD-019 · Medium · dim 3, 5 · `I`
**Zero nutrients are stored as unknown**
- **Where**: `add-nutrition-entry.use-case.ts` (truthiness checks)
- **Correction**: compare with `null`, as `calculateFoodPortionMacros` already does; reuse it.
- **Acceptance**: a food with 0 g fiber stores 0, not `null`.

#### AUD-020 · Medium · dim 2, 3 · `I`
**Workout sessions can be in the future or arbitrarily long**
- **Where**: `assert-valid-workout-session-period.validator.ts`
- **Impact**: distorts streak and hydration training minutes.
- **Correction**: reject future completion (with clock tolerance) and durations above a maximum (Q-06).
- **Risk**: offline sync of old sessions must keep working.
- **Acceptance**: future or oversized session returns `INVALID_WORKOUT_SESSION_PERIOD`.

#### AUD-021 · Medium · dim 7, 9 · `R` + `I`
**Request payloads are unbounded**
- **Where**: diet, recipe, workout plan and preference DTOs
- **Evidence**: no `ArrayMaxSize`/`MaxLength`; `mealsPerDay: -3` accepted on create; negative `availableTimePerDayInSeconds` accepted.
- **Correction**: add caps and minimums.
- **Acceptance**: oversized or negative input returns 400; realistic payloads pass.

### Phase 3: functional behavior and performance

#### AUD-022 · High · dim 2, 3 · `I`
**Workout preference update drops `trainingStyle` and `weeklyCardioMinutes`**
- **Where**: `workout-preference.controller.ts`
- **Impact**: the request succeeds, nothing changes, calorie and water targets use stale data.
- **Correction**: forward both fields.
- **Acceptance**: PATCH persists and returns both, including `null`.

#### AUD-023 · Medium · dim 2, 3 · `I`
**Partial plan update can exceed weekly availability**
- **Where**: `update-workout-plan.use-case.ts`, `assert-training-days-within-availability.validator.ts`
- **Root cause**: only the days sent are counted.
- **Correction**: validate stored days merged with the update.
- **Risk**: plans already above availability would become uneditable; validate only when the count grows.
- **Acceptance**: turning a rest day into training beyond availability returns 400.

#### AUD-024 · Medium · dim 7, 11 · `I`
**Application errors that map to 500 are not logged**
- **Where**: `http/filters/http-exception.filter.ts`
- **Correction / acceptance**: every 500 is logged with its cause; the response keeps its code.

#### AUD-025 · Low · dim 7 · `I`
**Invalid JSON from Open Food Facts becomes an unknown 500**
- **Where**: `open-food-facts.provider.ts`
- **Correction / acceptance**: same handling as the USDA provider: `FOOD_CATALOG_UNAVAILABLE`.

#### AUD-026 · Medium · dim 9 · `I`
**Collections grow without limit**
- **Where**: weight and measurement evolution, nutrition entries range, diets, recipes, workout plans
- **Correction**: bounded date range or pagination per endpoint (PF-003).
- **Dependencies**: contract change; page sizes and ranges need Q-06 and a note in [contracts/](./contracts/api-changes.md).
- **Acceptance**: no listed endpoint can return an unbounded number of items.

#### AUD-027 · Medium · dim 9 · `I`
**N+1 queries**
- **Where**: `get-hydration-logs` and `get-hydration-entries` (the log query already includes entries), `diet-meals.service.ts` and `recipe-ingredient-foods.service.ts` (one query per food)
- **Correction**: use included entries; fetch foods in one `findMany`.
- **Acceptance**: query count is constant for 1 or 30 days and 1 or 30 foods; responses identical.

#### AUD-028 · Medium · dim 5, 9 · `I`
**Missing indexes for date-range queries**
- **Where**: `prisma/schema.prisma`: `nutrition_entries` has no `[userId, consumedAt]`; `hydration_entries` only indexes the log id
- **Correction**: additive index migration for the queries that filter by user and time.
- **Dependencies**: do after AUD-027, which may remove the need on hydration.
- **Acceptance**: `EXPLAIN` on a seeded test database uses the index.

### Phase 4: architecture, safety net and operations

#### AUD-029 · Medium · dim 10 · `T`
**The e2e suite references a removed module**
- **Where**: `test/notification.e2e-spec.ts` imports `src/modules/notification` (removed in `dbfa5ac`)
- **Correction**: delete the file.
- **Acceptance**: `pnpm test:e2e` loads every suite. **Schedule first**: e2e is a gate.

#### AUD-030 · Medium · dim 10 · `T`
**Persistence is practically untested**
- **Evidence**: 31 of 32 Prisma repositories have 0% statement coverage; total statements 53.51%; typecheck config includes only one e2e file.
- **Correction**: integration tests for the repositories touched by corrections; include `test/` in typecheck.
- **Dependencies**: needs a disposable database (Q-04).
- **Acceptance**: every repository changed by this plan has a test; coverage ≥ baseline.

#### AUD-031 · Medium · dim 1 · `T`
**Application and domain depend on the HTTP layer**
- **Evidence**: 117 application/domain files import HTTP code (71 import `http/errors`, 23 use cases call presenters).
- **Root cause**: the earlier convention placed error base classes under `http/`; the constitution now forbids it.
- **Correction**: move error base classes to `shared/errors`; use cases return entities, controllers present them.
- **Dependencies / risk**: large mechanical change (Q-08). Do after behavior fixes. Responses must be byte-identical.
- **Acceptance**: a search for HTTP imports in `application/` and `domain/` returns nothing; tests unchanged in assertions.

#### AUD-032 · Low · dim 1 · `T`
**Other boundary leaks**
- **Where**: `prisma-nutrition-entry.repository.ts` imports `FoodPresenter`; `macro-target.service.ts`, `add-nutrition-entry.use-case.ts` and some repository contracts expose Prisma types
- **Correction / acceptance**: domain types only; no `generated/prisma` import in `application/` or `domain/` contracts.

#### AUD-033 · Medium · dim 7 · `T`
**TypeScript is not strict**
- **Where**: `tsconfig.json` (`noImplicitAny`, `strictBindCallApply`, `strictPropertyInitialization`, `noFallthroughCasesInSwitch` off)
- **Evidence**: a probe with `--strict --noImplicitAny` reports 1 error.
- **Correction / acceptance**: `strict: true`, typecheck passes. `strictPropertyInitialization` on DTOs may need `!`; measure first.

#### AUD-034 · Medium · dim 11 · `I`
**Operational visibility is missing (constitution VIII)**
- **Evidence**: no structured or correlated logs, health check ignores database and Redis, no shutdown hooks.
- **Correction**: Nest `ConsoleLogger` JSON mode with a request id from `nestjs-cls`; health check pings both; `enableShutdownHooks`. A monitoring service needs approval (Q-09).
- **Acceptance**: each log line carries the request id and no personal data; health reports a down dependency.

#### AUD-035 · Medium · dim 11 · `I`
**Configuration is not validated at startup**
- **Where**: `app.module.ts`, `jwt.strategy.ts`, `.env.example`
- **Evidence**: variables are cast from `process.env`; the `.env.example` comment contradicts `envFilePath`.
- **Correction**: a validate function on `ConfigModule` using the installed `class-validator`.
- **Risk**: optional integrations (S3, social, weather, USDA) must stay optional.
- **Acceptance**: startup fails naming the missing required variable.

#### AUD-036 · Medium · dim 6 · `T`
**OpenAPI omits most error responses**
- **Evidence**: 10 error-response decorators across 87 routes.
- **Correction / acceptance**: each route documents its statuses and codes, after all behavior changes.

#### AUD-037 · Low · dim 12 · `T`
**Lint fails on `main`**
- **Where**: `plan-diet-portions.dto.ts`, `meal-planner.controller.spec.ts`, `prisma-meal-planner-food.repository.ts`
- **Correction / acceptance**: `pnpm lint:fix`; `pnpm lint` passes. **Schedule first**.

### Phase 5: maintainability

#### AUD-038 · Low · dim 8 · `T`
**Dead code**
- `TransactionContextService.set/clear`, `MealRepository.create`, `HydrationLogRepository.findOne`; columns `users.last_weight_reminder_sent_at` and `hydration_logs.climate_notified_at` left by the removed notification module.
- **Correction**: delete code after a reference check. Dropping columns is destructive (Q-10; recommended: keep).
- **Acceptance**: typecheck, tests and build pass.

#### AUD-039 · Low · dim 8 · `I`
**Duplicated food resolution**
- `DietMealsService.resolveFoods` and `RecipeIngredientFoodsService.build`: merge together with AUD-027.

#### AUD-040 · Low · dim 8 · `I`
**Two repositories for workout sessions**
- `WorkoutSessionRepository` and `CompletedWorkoutSessionRepository`: merge only if the tests cover both users.

#### AUD-041 · Low · dim 6, 12 · `I`
**Inconsistent REST conventions**
- `weight-log` (singular) vs `weight-logs`; `me/...` vs `.../me`; ids in the query on `DELETE diets/me` and `DELETE hydration-entries/me`; verb paths (`activate`).
- **Correction**: breaking change for the app; apply only those the owner picks (Q-11).

#### AUD-042 · Low · dim 11 · `I`
**Seed depends on downloading `tsx` at run time**
- **Where**: `prisma.config.ts` (`pnpm dlx tsx`)
- **Correction**: run it with the installed `ts-node`. **Acceptance**: seed runs offline on a disposable database.

## Potential risks (not verified as defects)

| ID | Severity | Risk | How to confirm / proposed action |
|---|---|---|---|
| RSK-01 | High | Sign-up does not verify e-mail, and social sign-in links by e-mail: whoever pre-registers a victim's address keeps password access. Linking by verified e-mail is documented behavior. | Owner policy (Q-01) |
| RSK-02 | Medium | Orphan-image cleanup only checks recipe covers; `workout_days.cover_image_url` accepts any string, so an uploaded image used there would be deleted | Q-12 |
| RSK-03 | Resolved (owner) | Redis in production was without TLS; owner reports TLS is now on. Database uses `sslmode=require` | Confirm `rediss://` in the production `REDIS_URL` during Phase 1 |
| RSK-04 | Accepted (1 instance) | Throttler storage is in memory and crons run on every instance | Only matters with more than one instance (Q-03) |
| RSK-05 | Medium | Recipe/diet totals are updated by deltas computed outside the transaction and can drift under concurrency | Integration test with concurrent updates |
| RSK-06 | Medium | Hydration-climate and suggestion crons process all users one by one; accepting a suggestion replans every diet inside the request | Measure with seeded data (Q-05) |
| RSK-07 | Medium | `POST /diets/portions` loads up to ~700 foods per call; p95 ≤ 500 ms unverified for it and for all other routes | Q-05 |
| RSK-08 | Low | Social identity token nonce is not verified | Needs app support |
| RSK-09 | Low | Reset token contains the e-mail and travels in the URL query | Review access-log retention |
| RSK-10 | Low | `prisma-nutrition-log.repository.ts` uses `this.prisma` instead of `this.db`; no current caller runs it in a transaction | One-line fix alongside any change there |
| RSK-11 | Low | Workout days created together share `createdAt`, so their order may be unstable | Integration test; order by week day if confirmed |

## Improvement opportunities (only with approval, FR-010)

| ID | Proposal |
|---|---|
| IMP-01 | Replace `TransactionRunner` with repository `$transaction` where one repository suffices |
| IMP-02 | Add `createdAt`/`updatedAt` to `nutrition_entries` |
| IMP-03 | Return 502/503 instead of 500 for `FOOD_CATALOG_UNAVAILABLE` |
| IMP-04 | `onDelete: Restrict` for foods referenced by meals and recipes |
| IMP-05 | Import throttler types from the package root, not `@nestjs/throttler/dist` |
| IMP-06 | Review the `heavy` 5/min limit on `GET profiles/me` and `GET workouts/preferences/me` |

## Additions from the deep review (T005–T008, T009)

Found by the Phase 2 review. Provenance: AUD-043 reproduced numerically; AUD-044/045 confirmed by reading the code and grep; the other items rest on code reading and must have their Red test reproduce them before any correction. Nothing here is Critical.

### Confirmed defects

#### AUD-043 · Medium · dim 2, 3, 10 · `R`
**Apparent temperature falls below the air temperature in dry heat, so the water goal is understated**
- **Where**: `modules/weather/application/utils/calculate-apparent-temperature.util.ts` (final `return toCelsius(heatIndex)`); consumer `modules/hydration/application/utils/resolve-climate-hydration-adjustment.util.ts`.
- **Evidence / root cause**: the Rothfusz branch has no floor, unlike the `< 80 °F` branch (`Math.max(air, ...)`). Reproduced: 40 °C/10% → 36.7; 35 °C/20% → 33.0; 30 °C/30% → 28.8. With the 25/30/35 °C steps, 35 °C/20% gets +500 ml instead of +750 ml; the result is not monotonic.
- **Impact**: users in hot, dry regions get a smaller hydration goal than due.
- **Correction**: `Math.max(airTemperatureInCelsius, toCelsius(heatIndex))` in that branch.
- **Acceptance**: `calculateApparentTemperature(40,10) >= 40`, `(35,20) >= 35`, `(30,30) >= 30`; ambient 35 °C/20% gives +750 ml.

#### AUD-044 · Medium · dim 6 · `R`
**OpenAPI declares no security on any route**
- **Where**: `main.ts:35` (`addBearerAuth()` only) and all 24 controllers.
- **Evidence**: `grep ApiBearerAuth|addSecurityRequirements|ApiSecurity src` returns 0. Authorize in Swagger UI does not send the token; public and protected routes are indistinguishable.
- **Impact**: "Try it out" fails on protected routes; generated clients get wrong auth.
- **Correction**: one global security requirement; empty security on public routes.
- **Acceptance**: `/docs-json` has `security: [{bearer: []}]` on protected routes and `security: []` on public ones.

#### AUD-045 · Low · dim 6 · `R`
**`PATCH /diet-preferences/me` documents 201 but returns 200**
- **Where**: `modules/diet/diet-preference/http/diet-preferences.controller.ts:43` (`@ApiCreatedResponse`, no `@HttpCode`).
- **Correction**: `@ApiOkResponse`. **Acceptance**: `/docs-json` lists 200 and not 201 for that route.

#### AUD-046 · Low · dim 6 · `R`
**Missing or empty response contracts** (to confirm against `/docs-json`)
- **Where**: `onboarding.controller.ts:17` (`GET status` untyped); `workout-plan.controller.ts:121` (`activate`, 204 without `@ApiNoContentResponse`); `hydration-entry.controller.ts:39,48` (`@ApiOkResponse({})`); `user.controller.ts:47` (`exportData` has no schema).
- **Acceptance**: each route has a non-empty response schema or an explicit 204. Related to AUD-036 and AUD-041.

#### AUD-047 · Medium · dim 10 · `R`
**Auth guards and the exception filter have no unit tests**
- **Where**: `http/guards/jwt-auth.guard.ts`, `http/guards/onboarding.guard.ts`, `http/filters/http-exception.filter.ts`.
- **Impact**: the main security barrier and the error mapping that AUD-017 and AUD-024 will change are untested.
- **Acceptance**: specs for no token, expired token, token before `passwordChangedAt`, `@Public`, onboarding block and `@SkipOnboarding`, domain error → status, unknown error → 500 without detail leak.

#### AUD-048 · Medium · dim 10 · `R`
**No per-route tests of status code, validation and ownership**
- **Where**: `test/` (2 effective suites, both auth) and 22 of 24 controllers without a controller spec.
- **Acceptance**: one e2e or contract test per high-risk module (diet, hydration, workout-session, upload, user delete/export) covering expected status, 400 on extra field, 401 without token, 404 on another user's resource. Does not duplicate AUD-030 (repositories only).

#### AUD-049 · Low · dim 10 · `R`
**Assertions that cannot fail**
- **Where**: `signin.use-case.spec.ts:69-73`, `refresh-tokens.use-case.spec.ts:98-102`, `signout.use-case.spec.ts:53-55` (only `toBeDefined`); `update-diet.use-case.spec.ts:86`, `plan-diet-portions.use-case.spec.ts:61`, `check-macro-target-suggestions.use-case.spec.ts:62` (bare `toHaveBeenCalled()`). 115 bare `toHaveBeenCalled()` overall, mostly not inspected.
- **Acceptance**: remove the 3 init tests; use `toHaveBeenCalledWith(...)` in the 3 others.

#### AUD-050 · Low · dim 1, 12 · `R`
**More than one exported function per util file (project rule)**
- **Where**: `diet/meal-planner/application/utils/`: `planner-nutrient-vector.util.ts` (8), `is-nutrient-source.util.ts` (3), `evaluate-meal-status.util.ts` (2), `evaluate-meal-fit.util.ts` (2 + constant), `list-household-portion-options.util.ts` (2); `food/application/utils/normalize-food-name.util.ts` (2).
- **Acceptance**: one exported function per file, imports updated, no assertion changes.

### Potential risks

| ID | Sev. | Dim | Risk | Where | Confirm by |
|---|---|---|---|---|---|
| RSK-12 | High | 9, 4 | Portion search grows as 2^n foods per meal (budget of 20,000 holds only for n ≤ 4); `POST /diets/portions` has no `ArrayMaxSize`; authenticated event-loop stall. Fold the cap into AUD-021 if confirmed | `search-household-portions.util.ts:26-37,97-118`; `plan-diet-portions.dto.ts` | Timing test with n = 12, 20 |
| RSK-13 | Low | 3 | Infinite or huge loop when `gramsPerUnit <= 0` | `list-household-portion-options.util.ts`; `food_portions.grams_per_unit` has no CHECK | Test with 0, -5, NaN |
| RSK-14 | Low | 10 | Risky branches without specs: `build-macro-target-calculation-input`, `resolve-average-daily-steps`, `detect-meal-hints`, `evaluate-meal-fit`, `is-nutrient-source`, `resolve-portion-bounds`, `resolve-nutrient-weights`, `to-plan-diet-meals`, `to-weather-grid-key`; PREGNANT with null trimester untested | `src/modules/**/utils` | Add specs |
| RSK-15 | Low | 4, 11 | Weather refresh sends first user's exact coordinates for the whole 0.1° cell; failures retried every hour with no backoff; `toFixed(1)` yields `-0.0` and `0.0` keys | `refresh-weather-forecasts.use-case.ts`; `met-norway-weather-forecast.provider.ts` | Use-case test with provider failure |
| RSK-16 | Low | 10 | No specs for the user data export mapper and the unit-converting presenters (weight-log, body-measurement, profile, health-profile); the `profile: true` include could expose new columns | `user-data-export.mapper.ts`; four presenters | Allowlist spec |
| RSK-17 | Low | 5, 11 | Early migrations drop data or add NOT NULL without default; chain applies only to an empty database | `20260412043914`, `20260520192549`, `20260809114857`, `20260821235043` | `migrate deploy` on an empty database |
| RSK-18 | Medium | 2, 5 | Backfill of `available_week_days` uses the first N weekdays, not the plan's real days | `20261121001335_...` | Needs owner: did the table have real rows? |
| RSK-19 | Medium | 5 | No CHECK on amounts, weights, steps, coordinates, `grams_per_unit`, `fluid_restriction_in_ml`; complements AUD-014/016/018/021 | schema and migrations | Integration test of out-of-range INSERT |
| RSK-20 | Medium | 9, 5 | FK columns without a usable index (`nutrition_entries.diet_id`/`food_id`, `hydration_entries.user_id`, `body_measurement_entries.user_id`, `workout_sessions.workout_day_id`); account deletion scans whole tables. Complements AUD-028 | `prisma/schema.prisma`; `prisma-user.repository.ts:145` | `EXPLAIN` of user delete |
| RSK-21 | Medium | 9 | Food search (`unaccent ILIKE '%x%'` over JSON) cannot use an index | `prisma-food.repository.ts`; `20261121200000_...` | `EXPLAIN ANALYZE` on a seeded catalogue |

Dropped as duplicates or not worth a task: `POST signin` returning 201 and missing error codes on auth routes (inside AUD-036); `GET reset-password` without `@ApiOperation`.

## Checked and rejected (not defects)

| Suspicion | Why rejected |
|---|---|
| Session sync rejects system set types sent as UUID | The documented convention is the type **key** for system types (`git show 92fb7af^:CLAUDE.md`) |
| `GET onboarding/status` completes onboarding | Documented behavior |
| Malformed JSON or large bodies become 500 | Reproduced: 400, 413, 415 |
| Empty nutrition days distort calibration | `summarizeEvolution` filters by a minimum of kcal |
| Duplicate meal names corrupt portion recalculation | Prevented by `@@unique([dietId, name])` (see AUD-017) |
| Account deletion leaves orphans or fails on `NO ACTION` keys | Repository deletes in the correct order |
| Water goal changes without consent | Intentional product decision |

## Owner decisions (2026-12-09)

| Q | Answer | Effect |
|---|---|---|
| Q-01 | Recommendation approved | RSK-01 becomes a defect to fix: social sign-in on an existing e-mail links the provider, clears the password hash and revokes the user's tokens (documented in the contract notes) |
| Q-02 | Yes | AUD-007: separate secret, database and Redis for production; the owner creates the services and secrets, the plan changes only configuration and documentation |
| Q-03 | Trusted proxy `10.0.1.6` | AUD-003: `trustProxy` reads this address from the environment. 1 instance, Redis without TLS (answered): RSK-04 (in-memory throttler, crons) is accepted risk for now; RSK-03 resolved: owner reports Redis now uses TLS; verify that `REDIS_URL` in production uses `rediss://` |
| Q-04 | Yes | e2e/integration may run against `TEST_DATABASE_URL`. Condition kept: not against the Redis shared with production (see AUD-007) until it is separated |
| Q-06 | Yes | Limits in research.md R6 approved |
| Q-08 | Yes | AUD-031 approved as its own phase |

| Q-05 | Approve `autocannon` (dev dependency) | PF-004/005 verified by load test on synthetic data in a disposable database |
| Q-07 | Warn the app | AUD-005: new additive response field listing unrecognised allergy/restriction labels |
| Q-09 | Not now | AUD-034: structured logs and health check only; VIII stays PARTIAL in Complexity Tracking |
| Q-10 | Drop the columns | AUD-038: destructive migration approved for `users.last_weight_reminder_sent_at` and `hydration_logs.climate_notified_at` (no production data); still needs a reference check first |
| Q-11 | Fix all naming inconsistencies | AUD-041 in scope: breaking route changes on `v1`, with a full migration note in contracts/api-changes.md. Do it as the last change of Phase 5, one module per commit |
| Q-12 | The app sends uploaded images as workout-day covers | RSK-02 becomes a defect: orphan cleanup must also consider `workout_days.cover_image_url`, and the API must validate ownership of that URL as it does for recipes |

All open questions are answered.

## Open questions for the owner

| ID | Question | Recommendation | Blocks |
|---|---|---|---|
| Q-01 | Social sign-in with an e-mail already registered by password (never verified): link, refuse, or link and clear the password? | Link and clear the password, revoking tokens | RSK-01 |
| Q-02 | Can you create a separate database, Redis and JWT secret for production? | Yes | AUD-007 |
| Q-03 | Where will production run: proxy IP/CIDR, number of instances, Redis network? | — | AUD-003, RSK-03/04 |
| Q-04 | May the e2e/integration tests run against `TEST_DATABASE_URL` (they apply migrations and delete users) and the Redis they currently share? | A disposable database branch and Redis database | AUD-029/030 verification |
| Q-05 | Approve a load-test tool (new dev dependency) to verify p95 ≤ 500 ms at 10,000 DAU? | Approve `autocannon`, dev only | PF-004/005, RSK-06/07 |
| Q-06 | Approve the limits proposed in [research.md](./research.md#r6-validation-limits)? | Approve | AUD-001/014/016/018/020/021/026 |
| Q-07 | An allergy label the planner does not recognise: ignore, warn the app, or stop suggestions? | Warn the app (additive field) — a small feature, so your call | AUD-005 (remainder) |
| Q-08 | Approve the ~117-file layering refactor? | Approve, as its own phase | AUD-031 |
| Q-09 | Add an external monitoring service? | Not now; structured logs and health checks only | AUD-034 |
| Q-10 | Drop the two dead columns (destructive migration)? | Keep | AUD-038 |
| Q-11 | Which REST naming changes are worth breaking the app for? | None for now | AUD-041 |
| Q-12 | Does the app upload images for workout days? | — | RSK-02 |

## Found during execution (2026-12-09, T098)

#### AUD-051 · Medium · dim 5, 7 · `R`
**`upsert` on a composite unique key is not an atomic `ON CONFLICT` in Prisma, so concurrent first writes fail with P2002**
- **Where**: `hydration-log`, `nutrition-log`, `weight-log` and `body-measurement-log` repositories.
- **Evidence**: integration specs on the disposable database failed intermittently ("Unique constraint failed on the fields: (`user_id`, `date`)"); AUD-018 had declared the hydration case fixed.
- **Correction**: hydration log uses `createMany({ skipDuplicates })` then a read; the other three retry once through `retryOnUniqueViolation` (`src/infra/database/`).
- **Status**: Fixed, with integration specs for each repository.

#### AUD-052 · Low · dim 10 · `R`
**`test/auth.e2e-spec.ts` stopped compiling its module after T077 (`AppService` needs `PrismaService`) and `pnpm test:e2e` hung on `--detectOpenHandles`**
- **Status**: Fixed (`DatabaseModule` imported in the test); the integration script uses `--forceExit`.

#### AUD-053 · Low · dim 11 · `I`
**`prisma migrate` held a session advisory lock through pgbouncer after an interrupted or finished run, so later `migrate deploy` calls timed out (P1002)**
- **Status**: Accepted risk for the disposable database (the stale session was terminated by hand); no code change. Relevant if a migration runs against a pooled URL in production.

Unresolved after this run: see the Open and Deferred rows of the table in `verification.md` (RSK-03, 05, 08, 09, 14–19, 21; AUD-007, 030, 040, 048 in part).
