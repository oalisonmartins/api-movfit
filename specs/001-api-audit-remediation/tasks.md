---

description: "Remediation task list for the API audit (findings AUD-001…042, promoted RSK-01/02)"
---

# Tasks: API Audit and Remediation

**Input**: `specs/001-api-audit-remediation/` (spec.md, plan.md, findings.md, research.md, data-model.md, contracts/api-changes.md, quickstart.md) and `.specify/memory/constitution.md` v1.0.0.

**Tests**: REQUIRED. FR-011 and constitution III make every behavioral correction test-first.

**Organization**: by user story (US1 know the state, US2 Critical/High, US3 Medium/Low), after Setup and the Foundational green baseline. Inside US2/US3, tasks follow the plan's remediation order (security → data integrity → functional → architecture → maintainability).

## Format

`- [ ] T### [P?] [US?] [Finding IDs] Action — files. Done: measurable criterion.`

- **[P]**: different files, no dependency on an incomplete task.
- **BLOCKED**: do not start until the stated gate is resolved. A blocked task is never worked around.
- Paths are repository-relative. `X.spec.ts` means the unit test co-located with `X.ts` (create it if missing). Paths marked *(locate)* must be confirmed with a search before editing.
- Finding IDs are the ones in `findings.md`. Only confirmed defects (AUD-*) and the two risks the owner promoted (RSK-01, RSK-02) have remediation tasks. Other risks only get a *confirmation* task; a fix exists only if the test reproduces the problem. Improvements (IMP-*) get no task (see Final phase).

## TDD protocol (applies to every `RED`/`GREEN` pair)

- **RED** task = steps 1–2: write or update the regression test named in the finding's acceptance criterion, run it, and confirm it fails **for the stated reason** (not a compile error or fixture mistake). Record the failing assertion in `verification.md`.
- **GREEN** task = steps 3–5: smallest complete correction, run the RED test until it passes, refactor with tests green and no behavior change, then run the touched module's tests.
- Each repository file changed by a correction gets an integration test in the same change (AUD-030 rule in plan.md).
- **Commits (authorized by the owner on 2026-12-09)**: each GREEN task, and each structural task, ends with a commit on the current branch (`main` unless told otherwise) once its checks pass. Rules from `.claude/rules/git.md`: Conventional Commits, one imperative English subject ≤ 72 characters, no body, no trailers; one complete logical change per commit (a RED+GREEN pair is one commit, with the test included); inspect `git diff` and stage only the files of that change, never secrets or the user's unrelated edits. Still **not** authorized: push, pull request, branch creation, history rewrite, hooks skipped. `specs/` is untracked: commit its updates separately with `docs:`.
- Whenever a contract changes, update the matching row in `contracts/api-changes.md` in the same task.

**Owner confirmations on record (2026-12-09)**: automatic commits as above; where the register's open-question table differs from the "Owner decisions" table, the decisions table wins (Q-10 drop the columns, Q-11 fix all naming). The owner also confirmed that all databases are disposable (no real data). This unblocks T087 and the database side of T003; Later the owner also confirmed the Redis is disposable (unblocks T003 fully) and approved the review (T010). T035 was deferred by the owner and T071 was approved (date lists ≤ 366 days; item lists paginated 20 default / 50 max). Nothing remains blocked by the owner.

**Phase gate command set** ("Gates"): `pnpm typecheck && pnpm lint && pnpm test && pnpm build`; plus `pnpm test:e2e` for phases that touch HTTP, guards or persistence (only once T003 is unblocked).

---

## Phase 1: Setup

**Purpose**: a place to record evidence and a safe place to run tests. No source changes.

- [X] T001 Create `specs/001-api-audit-remediation/verification.md` with: the baseline table copied from plan.md, an empty per-finding table (ID, RED evidence, GREEN evidence, disposition), and an empty "new findings" list. Done: file exists; every AUD/RSK ID from findings.md appears once.
- [X] T002 [P] Re-run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:cov`, `pnpm build`, `pnpm audit --prod` and compare with the plan baseline; record deviations in `verification.md`. Done: any difference from plan.md is written down (SP-002: local only, synthetic data).
- [X] T003 **UNBLOCKED (owner, 2026-12-09)** The owner confirmed that every database and the Redis in use are disposable (app in development, no real data), so e2e, integration, migrations and resets may run on them. Done: `TEST_DATABASE_URL` and `REDIS_URL` for tests are identified (without printing values) and the confirmation is recorded in `verification.md`.
- [X] T004 [P] Ask the owner to confirm that the production `REDIS_URL` uses `rediss://` (RSK-03, resolved by the owner's report). Done: answer recorded in `verification.md`; do not read or print the secret value (FR-007). **DONE (2026-12-09)**: owner answered that production uses `redis://` and accepts it; recorded as Accepted risk (RSK-03).

---

## Phase 2: User Story 1 — Know the real state of the API (P1)

**Goal**: the audit covers every inventory item before any correction (FR-001, FR-008, SC-001).

**Independent test**: the coverage matrix in plan.md has no `◐` and each item of "Not yet inspected in depth" has a recorded result.

- [X] T005 [P] [US1] Review the pure calculation utilities (macro target, hydration goal, climate adjustment, meal-planner solver and ranking, food classification, weather summary) in `src/modules/macro-target/`, `src/modules/hydration/application/utils/`, `src/modules/diet/meal-planner/application/utils/`, `src/modules/food/application/utils/`, `src/modules/weather/`. Done: result per file group (finding, none, or n/a) in `verification.md`; new findings use the FR-004 attributes and the next free AUD number.
- [X] T006 [P] [US1] Review mappers and presenters not already tied to a finding under `src/modules/*/infra/mappers/` and `src/modules/*/http/presenters/`. Done: same recording rule as T005.
- [X] T007 [P] [US1] Review the SQL of the 49 migrations in `prisma/migrations/` against `prisma/schema.prisma` (indexes, defaults, destructive steps). Done: same recording rule.
- [X] T008 [P] [US1] Check Swagger schema accuracy per route (87 routes) and the assertion quality of existing tests in `src/**/*.spec.ts` and `test/`. Done: same recording rule.
- [X] T009 [US1] (after T005–T008) Resolve every `◐` in the plan.md coverage matrix, add any new findings to `findings.md`, and update the matrix. Done: no `◐` remains; each of the 20 matrix rows has a result for the 12 dimensions (SC-001). A new Critical finding is reported to the owner immediately.
- [X] T010 [US1] **UNBLOCKED (owner approved the review, 2026-12-09)** Owner approval of the register as reviewed. Condition: findings added by T009 are reported to the owner before their corrections start (a new Critical immediately). Done: approval and any T009 additions recorded in `verification.md`; Phase 3 onward may start once T009 is complete.

**Checkpoint US1**: coverage matrix complete; register reviewed.

---

## Phase 3: Foundational — green baseline (blocks all remediation)

**Purpose**: gates must be trustworthy before fixing anything. Both items are scheduled first by the register.

- [X] T011 [P] [AUD-037] Run `pnpm lint:fix`; confirm the diff touches only `src/modules/diet/meal-planner/http/dtos/plan-diet-portions.dto.ts`, `src/modules/diet/meal-planner/http/meal-planner.controller.spec.ts`, `src/modules/diet/meal-planner/infra/repositories/prisma-meal-planner-food.repository.ts` *(locate the last two)*. Structural. Done: `pnpm lint` exits 0; `pnpm test` still 146 suites / 564 tests.
- [X] T012 [P] [AUD-029] Delete `test/notification.e2e-spec.ts` (imports the removed `src/modules/notification`). Structural. Done: `grep -r "modules/notification" test src` is empty; every remaining e2e suite loads.
- [X] T013 [AUD-029] **BLOCKED by T003** Run `pnpm test:e2e` on the disposable database and Redis and record the e2e baseline. Done: pass/fail per suite in `verification.md`; pre-existing failures listed, not fixed here.
- [X] T014 [AUD-030] [P] Add `test/` to the typecheck configuration (`tsconfig.json` or the config used by `pnpm typecheck`) so e2e files are checked. Structural. Done: `pnpm typecheck` passes with all e2e files included; if it fails because of existing e2e code, fix only type errors.

**Checkpoint F**: Gates green (typecheck, lint, unit tests, build). Coverage ≥ 53.51/47.22/53.2/52.72 %. e2e per T013 when unblocked.

---

## Phase 4: User Story 2 — Remove dangerous defects (P2, Critical and High)

**Goal**: no confirmed Critical or High defect remains without a final disposition (SC-003).

**Independent test**: each finding's RED test failed before and passes now; Gates green.

### 4.1 Critical and High (security, data integrity, functional)

- [X] T015 [US2] [AUD-001] RED: in `src/shared/utils/list-calendar-days.util.spec.ts` and the specs of `src/modules/hydration/hydration-log/application/use-cases/get-hydration-logs.use-case.ts` and `src/modules/hydration/hydration-entry/application/use-cases/get-hydration-entries.use-case.ts`, assert that `from=1000-01-01&to=3000-01-01` is rejected with a stable code and that the repository `findOrCreateMany` is never called; add a valid-range case. Done: tests fail because the range is accepted and rows are created (limits from research.md R6: ≤ 366 days, `to` ≤ today + 31).
- [X] T016 [US2] [AUD-001] GREEN: validate range in the DTOs `src/modules/hydration/hydration-log/http/dtos/get-hydration-logs.dto.ts` and `src/modules/hydration/hydration-entry/http/dtos/get-hydration-entries.dto.ts` or the use cases (reuse the 366-day workout-session rule; unit-dependent rules live in the use case), and make `src/modules/hydration/hydration-log/application/services/hydration-log.service.ts` never persist days outside the window. Update the AUD-001 row of `contracts/api-changes.md`. Done: T015 passes; valid range returns the same payload as before.
- [X] T017 [P] [US2] [AUD-004] RED: in a spec for `src/modules/food/http/dtos/list-foods.dto.ts` (validation via `class-validator`), assert 400 for `limit=1000000`, `limit=0`, `offset=-1`, `offset=10001`, and acceptance of defaults. Done: fails because values are accepted.
- [X] T018 [US2] [AUD-004] GREEN: add `@Min(1) @Max(50)` and `@Min(0) @Max(10000)` in `src/modules/food/http/dtos/list-foods.dto.ts`; check `src/modules/food/application/use-cases/list-foods.use-case.ts` still passes defaults. Done: T017 passes; Swagger shows the bounds.
- [X] T019 [P] [US2] [AUD-002] RED: add tests in `src/modules/auth/http/strategies/jwt.strategy.spec.ts`, `src/modules/auth/application/use-cases/refresh-tokens.use-case.spec.ts`, `src/modules/auth/application/use-cases/signout.use-case.spec.ts` and `src/modules/auth/infra/providers/jwt-token-generator.provider.spec.ts`: refresh token rejected by the strategy (401), access token rejected by refresh (401), each token carries its type claim. Done: fail because the tokens are interchangeable.
- [X] T020 [US2] [AUD-002] GREEN: add a token-type claim (`access` | `refresh`, research.md R1) in `src/modules/auth/infra/providers/jwt-token-generator.provider.ts` and require the expected type in `jwt.strategy.ts`, `refresh-tokens.use-case.ts` and `signout.use-case.ts` (signout accepts the refresh token). Update contracts row. Done: T019 passes; existing auth specs updated only where they build tokens.
- [X] T021 [P] [US2] [AUD-005] RED: table test in `src/modules/diet/meal-planner/application/utils/resolve-excluded-food-tags.util.spec.ts` for "lactose", "intolerância à lactose", "crustáceos", "amêndoas", "avelã" (and en/es equivalents) expecting the exclusion tags, plus a test that an unrecognised label is returned in a separate list (Q-07). Done: fails because no tag is produced.
- [X] T022 [US2] [AUD-005] GREEN: complete the pt/en/es term tables and apply restriction rules to allergies in `src/modules/diet/meal-planner/application/utils/resolve-excluded-food-tags.util.ts`; expose unrecognised labels as a new **additive** field in the planner response (`src/modules/diet/meal-planner/http/` controller/presenter and DTO, *(locate)*), documented in Swagger. Done: T021 passes; existing planner specs unchanged in assertions except the added field.
- [X] T023 [US2] [AUD-006] RED (non-behavioral): record `pnpm audit --prod --json` counts in `verification.md` (38 advisories) and the HTTP smoke list: `pnpm test:e2e` auth suites when unblocked, otherwise `pnpm start` boot check on the disposable environment. Done: baseline numbers recorded.
- [X] T024 [US2] [AUD-006] Move `cross-env` to `devDependencies` and update `@nestjs/platform-fastify` (≥ 11.2.4), `fastify` (≥ 5.12.2), `find-my-way`, `fast-uri`, `@fastify/static`, `js-yaml`, `brace-expansion` within current majors in `package.json` and `pnpm-lock.yaml` (consult the installed package changelogs via Context7 before bumping). Done: `pnpm audit --prod` shows no critical/high, or each remaining advisory has a disposition in `verification.md`; Gates green; app boots.
- [X] T025 [P] [US2] [AUD-003] (after T024) RED: unit test for the proxy-trust configuration helper used by `src/main.ts` (new small function in `src/infra/config/`, one function per file): `TRUST_PROXY=10.0.1.6` yields that list; unset yields `false`; `true` is rejected. Add an e2e/inject test showing a forged `X-Forwarded-For` from an untrusted peer does not change `request.ip` / throttler key. Done: fail because `trustProxy: true` is used.
- [X] T026 [US2] [AUD-003] GREEN: pass the IP/CIDR list from the environment to Fastify `trustProxy` in `src/main.ts`; set `TRUST_PROXY=10.0.1.6` in `.env.production` and document it in `.env.example` (no secret values printed). Done: T025 passes; Contract row AUD-003/008 updated.
- [X] T027 [P] [US2] [AUD-022] RED: in `src/modules/workout/workout-preference/http/workout-preference.controller.spec.ts` assert PATCH forwards and returns `trainingStyle` and `weeklyCardioMinutes`, including `null`. Done: fails because the controller drops both.
- [X] T028 [US2] [AUD-022] GREEN: forward both fields in `src/modules/workout/workout-preference/http/workout-preference.controller.ts` (check DTO, use case and repository types carry them). Done: T027 passes.
- [X] T029 [P] [US2] [AUD-014] RED: unit tests for the profile/onboarding use cases (`src/modules/profile/application/use-cases/create-profile.use-case.ts`, `update-profile.use-case.ts`, onboarding use case *(locate under `src/modules/onboarding/application/`)*) rejecting `currentWeight: -50`, weight outside 20–500 kg, height outside 50–280 cm, `birthDate` in the future or giving age outside 10–120, with a stable code; `language`/`locale` outside the allowed set. Done: fail because values are accepted.
- [X] T030 [US2] [AUD-014] GREEN: add one metric-range validator per file under `src/modules/profile/application/validators/` and call it from the three use cases (limits per research.md R6, unit-aware conversion before checking); constrain `language`/`locale` in `src/modules/profile/http/dtos/create-profile.dto.ts` and `src/modules/onboarding/http/dtos/complete-onboarding-setup.dto.ts`. Existing out-of-range rows are not rewritten. Done: T029 passes.
- [X] T031 [P] [US2] [AUD-015] RED: for every `Update*RequestDto` under `src/modules/*/http/dtos/` *(list with `grep -l "IsOptional" …`; record the list in verification.md)*, add a validation test: `null` on a non-nullable field returns 400; fields documented as nullable still accept `null`. Done: the profile case `{"height": null, "goal": null}` fails as 200/500 today.
- [X] T032 [US2] [AUD-015] GREEN: apply `@ValidateIf(v => v !== undefined)` (or equivalent) to non-nullable PATCH fields in the DTOs found in T031, starting with `src/modules/profile/http/dtos/`. Done: T031 passes; nullable fields untouched.
- [X] T033 [P] [US2] [RSK-01] RED: tests in `src/modules/auth/application/use-cases/` social sign-in specs *(locate)*: signing in with Google/Apple on an e-mail registered by password links the provider, clears the password hash, and revokes the user's tokens; a second password login fails. Done: fails because the hash and tokens are kept.
- [X] T034 [US2] [RSK-01] GREEN: implement linking-and-clearing in the social sign-in use case and revoke tokens through the existing token-blacklist/revocation contract *(locate)*; add the behavior to `contracts/api-changes.md` as a documented change (app must tell the user to reset the password to use e-mail login again). Done: T033 passes; `test/social-auth.e2e-spec.ts` updated if its expectation changes (confirm the new intent is the owner's Q-01 answer).
- [X] T035 [US2] [AUD-007] **DEFERRED (owner, 2026-12-09)** Separate `JWT_SECRET`, database and Redis per environment. Nothing is in production and all services are disposable, so the owner defers it until pre-launch; the owner will create the services and secrets then. Done now: disposition Deferred (owner-approved) recorded in `verification.md` with the pre-launch trigger; no config change. Reopen as a normal task when the owner provides the production services.

**Checkpoint 4.1** — Gates; `pnpm test:e2e` (auth, social-auth) when T003 is unblocked; `pnpm audit --prod` has no unjustified critical/high; contracts rows for AUD-001/002/003/004/005/RSK-01 present; Swagger still builds; `grep -r "trustProxy" src/main.ts` shows no `true`.

---

## Phase 5: User Story 3 — Clear the remaining confirmed defects (P3, Medium and Low)

**Goal**: all remaining confirmed defects fixed or given an approved disposition; potential risks confirmed or dispositioned.

**Independent test**: `verification.md` has a final disposition for every finding.

### 5.1 Security (Medium/Low)

- [X] T036 [P] [US3] [AUD-009] RED: concurrency test for `src/modules/auth/application/use-cases/refresh-tokens.use-case.ts` and `reset-password.use-case.ts`: two simultaneous uses of one token → exactly one success; unit test for a new atomic `claim` operation on `src/modules/auth/domain/contracts/token-blacklist.contract.ts`. Done: fails because `has()` + `add()` allow both.
- [X] T037 [US3] [AUD-009] GREEN: add a set-if-absent-with-expiry `claim` to the contract and `src/modules/auth/infra/providers/redis-token-blacklist.provider.ts` (Redis `SET … NX EX`, confirm the `ioredis` signature with Context7), use it in both use cases. Done: T036 passes; integration test against the disposable Redis once T003 is unblocked. **PARTIAL (2026-12-09)**: code and unit tests done in `77b2ed6`; the Redis integration test is pending because the development `REDIS_URL` uses `rediss://` against a Redis that does not speak TLS (ERR_SSL_WRONG_VERSION_NUMBER). Needs the owner to fix the URL or scheme. **DONE (2026-12-09)**: `redis-token-blacklist.provider.int-spec.ts` passes against the configured Redis (the URL now uses `redis:`, the earlier TLS note is obsolete).
- [X] T038 [P] [US3] [AUD-008] RED: e2e/inject test: repeated requests with an invalid token end in 429, and the valid-token per-user limit is unchanged. Done: fails because authentication throws before the throttler.
- [X] T039 [US3] [AUD-008] (after T026) GREEN: add an IP-keyed throttler running before `JwtAuthGuard` in `src/app.module.ts` (global guard order) and keep the per-user guard after authentication. Done: T038 passes; contract row AUD-003/008 final.
- [X] T040 [P] [US3] [AUD-010] RED: `src/modules/auth/application/use-cases/forgot-password.use-case.spec.ts`: existing and unknown e-mails return the same result without awaiting the mailer; a mailer failure is logged, not thrown. Done: fails because the mail is awaited.
- [X] T041 [US3] [AUD-010] GREEN: dispatch the mail without awaiting in `forgot-password.use-case.ts`, logging failures without the e-mail address or token. Done: T040 passes.
- [X] T042 [P] [US3] [AUD-011] RED: specs for `src/modules/diet/application/services/diet-meals.service.ts` and `src/modules/diet/meal/application/use-cases/add-meal-recipe.use-case.ts`: a foreign or external image URL returns `UPLOADED_IMAGE_NOT_OWNED` on diet create/update and add-meal-recipe. Done: fail because the validator is not called.
- [X] T043 [US3] [AUD-011] GREEN: call `assertUploadedImageBelongsToUser` in both paths. Contracts row updated. Done: T042 passes.
- [X] T044 [P] [US3] [RSK-02] RED: tests for the orphan-image cron *(locate under `src/modules/upload/infra/`)* — an uploaded image used as `workout_days.cover_image_url` is not deleted — and for workout plan create/update (`src/modules/workout/workout-plan/application/use-cases/`) returning `UPLOADED_IMAGE_NOT_OWNED` for a foreign URL. Done: fail today.
- [X] T045 [US3] [RSK-02] GREEN: extend the orphan-image query/repository and call the ownership validator in workout plan create/update. Done: T044 passes; contracts row added.
- [X] T046 [P] [US3] [AUD-012] RED: `src/modules/auth/application/use-cases/signout.use-case.spec.ts`: token whose subject differs from the authenticated user is rejected and not blacklisted. Done: fails today. (Depends on T020 for the token shape.)
- [X] T047 [US3] [AUD-012] GREEN: compare subject in `signout.use-case.ts`. Done: T046 passes.
- [X] T048 [P] [US3] [AUD-013] RED: validation tests for `src/modules/auth/http/decorators/is-valid-strong-password.decorator.ts` (> 72 bytes, multi-byte characters) and `src/modules/auth/http/dtos/signup.dto.ts` (name > 100 chars). Done: fail today.
- [X] T049 [US3] [AUD-013] GREEN: add the byte-length limit and `@MaxLength(100)`. Done: T048 passes.

**Checkpoint 5.1** — Gates; e2e auth suites when unblocked; contracts rows AUD-008…013 present; `pnpm audit --prod` unchanged or better; no secret or e-mail in the new log lines.

### 5.2 Data integrity

- [X] T050 [P] [US3] [AUD-016] RED: specs for `src/modules/weight-log/` and `src/modules/body-measurement/` create use cases *(locate)*: date after today (user time zone) → 400; weight outside 20–500 kg → 400; profile `currentWeightInKg` unchanged. Done: fail today.
- [X] T051 [US3] [AUD-016] GREEN: add validators (one per file) in each module's `application/validators/`, reusing the time-zone helpers already used by the module. Done: T050 passes.
- [X] T052 [P] [US3] [AUD-017] RED: (a) `src/modules/diet/application/` diet create/update with two meals of the same name and different times → domain error with a code (400/409); (b) unit test for a `P2002` → `ConflictError` mapping with the constraint name logged (research.md R4; confirm Prisma 7 adapter error shape with Context7 and a test); (c) concurrent workout session sync with the same `clientId` returns the stored session both times (integration, needs T003). Done: (a) and (b) fail with 500/unknown today. **PARTIAL (2026-12-09)**: code and unit tests done; integration part pending (needs the Redis/database harness, T003 recorded; see verification.md). **DONE (2026-12-09)**: integration specs `prisma-completed-workout-session.repository.int-spec.ts` and `prisma-hydration-entry.repository.int-spec.ts` pass; they exposed that `hydrationLog.upsert` on the composite key is not atomic (P2002 under concurrency), fixed with `createMany({skipDuplicates})` + read.
- [X] T053 [US3] [AUD-017] GREEN: add the meal-name uniqueness validator in `src/modules/diet/application/validators/`; map `P2002` once in infrastructure (new single-function file under `src/infra/database/`, wired through the existing exception path, response body still `{error,status,message,code}`); return the stored session on `clientId` conflict in `src/modules/workout/workout-session/`. Done: T052 passes. **PARTIAL (2026-12-09)**: code and unit tests done; integration part pending (needs the Redis/database harness, T003 recorded; see verification.md). **DONE (2026-12-09)**: integration specs `prisma-completed-workout-session.repository.int-spec.ts` and `prisma-hydration-entry.repository.int-spec.ts` pass; they exposed that `hydrationLog.upsert` on the composite key is not atomic (P2002 under concurrency), fixed with `createMany({skipDuplicates})` + read.
- [X] T054 [P] [US3] [AUD-018] RED: integration test (needs T003) for `src/modules/hydration/hydration-entry/application/use-cases/update-hydration-entry.use-case.ts` and `hydration-log.service.ts`: concurrent updates keep `totalConsumedInMl` equal to the sum of entries; concurrent first writes of a day both succeed; amount outside 1–5,000 ml or `consumedAt` > now + 5 min → 400. Unit tests for the bounds run without T003. Done: fail today. **PARTIAL (2026-12-09)**: code and unit tests done; integration part pending (needs the Redis/database harness, T003 recorded; see verification.md). **DONE (2026-12-09)**: integration specs `prisma-completed-workout-session.repository.int-spec.ts` and `prisma-hydration-entry.repository.int-spec.ts` pass; they exposed that `hydrationLog.upsert` on the composite key is not atomic (P2002 under concurrency), fixed with `createMany({skipDuplicates})` + read.
- [X] T055 [US3] [AUD-018] GREEN: read and update inside the repository `$transaction` (`src/modules/hydration/**/infra/repositories/`, follows the memory rule "transactions in repository"), `createMany({skipDuplicates})`/upsert for log creation (also used by the climate cron), and bound amount/time in the DTO or use case. Done: T054 passes. **PARTIAL (2026-12-09)**: code and unit tests done; integration part pending (needs the Redis/database harness, T003 recorded; see verification.md). **DONE (2026-12-09)**: integration specs `prisma-completed-workout-session.repository.int-spec.ts` and `prisma-hydration-entry.repository.int-spec.ts` pass; they exposed that `hydrationLog.upsert` on the composite key is not atomic (P2002 under concurrency), fixed with `createMany({skipDuplicates})` + read.
- [X] T056 [P] [US3] [AUD-019] RED: `src/modules/nutrition/nutrition-entry/application/use-cases/add-nutrition-entry.use-case.spec.ts`: a food with 0 g fiber stores `0`, an unknown nutrient stores `null`. Done: fails today.
- [X] T057 [US3] [AUD-019] GREEN: compare with `null` in `add-nutrition-entry.use-case.ts`, reusing `calculateFoodPortionMacros`. Done: T056 passes.
- [X] T058 [P] [US3] [AUD-020] RED: `src/modules/workout/workout-session/application/validators/assert-valid-workout-session-period.validator.spec.ts`: completion > now + 5 min and duration > 24 h → `INVALID_WORKOUT_SESSION_PERIOD`; an old offline-synced session still passes. Done: fail today.
- [X] T059 [US3] [AUD-020] GREEN: update the validator. Done: T058 passes.
- [X] T060 [P] [US3] [AUD-021] RED: DTO validation specs for diet, recipe, workout plan and preference DTOs under `src/modules/diet/**/http/dtos/` and `src/modules/workout/**/http/dtos/`: arrays and strings over the research.md R6 caps, `mealsPerDay` < 1 or > 12, negative `availableTimePerDayInSeconds` → 400; realistic payloads pass. Done: fail today.
- [X] T061 [US3] [AUD-021] GREEN: add `@ArrayMaxSize`, `@MaxLength`, `@Min`/`@Max` per R6. Done: T060 passes; Swagger lists the bounds.

**Checkpoint 5.2** — Gates; e2e + integration for hydration, diet, sessions when unblocked; invariants of `data-model.md` ("Invariants the corrections enforce") each backed by a passing test; contracts rows AUD-013–021 present; no 500 for duplicate meal names.

### 5.3 Functional, performance and operations

- [X] T062 [P] [US3] [AUD-023] RED: `src/modules/workout/workout-plan/application/use-cases/update-workout-plan.use-case.spec.ts`: turning a rest day into a training day beyond availability → 400; a plan already above availability remains editable unless the training-day count grows. Done: fails today.
- [X] T063 [US3] [AUD-023] GREEN: merge stored days with the update in the use case and pass the merged set to `assert-training-days-within-availability.validator.ts`. Done: T062 passes.
- [X] T064 [P] [US3] [AUD-024] RED: `src/http/filters/http-exception.filter.spec.ts`: a 500-mapped error logs its cause (and no personal data) while the response is unchanged. Done: fails because nothing is logged.
- [X] T065 [US3] [AUD-024] GREEN: log every 500 with its cause in `src/http/filters/http-exception.filter.ts`. Done: T064 passes.
- [X] T066 [P] [US3] [AUD-025] RED: `src/modules/food/infra/providers/open-food-facts.provider.spec.ts`: invalid JSON → `FOOD_CATALOG_UNAVAILABLE`, as the USDA provider does. Done: fails with an unknown 500.
- [X] T067 [US3] [AUD-025] GREEN: same handling as the USDA provider. Done: T066 passes.
- [X] T068 [P] [US3] [AUD-027] RED: query-count tests (Prisma query spy; integration when unblocked, otherwise unit with repository call counts) for `get-hydration-logs`/`get-hydration-entries` (1 vs 30 days) and for `src/modules/diet/application/services/diet-meals.service.ts` and `src/modules/diet/recipe/application/services/recipe-ingredient-foods.service.ts` (1 vs 30 foods), plus identical-response assertions. Record measurements before (PF-002). Done: counts grow with N today.
- [X] T069 [US3] [AUD-027] [AUD-039] GREEN: use the already-included entries in the hydration use cases; fetch foods in one `findMany`; merge `DietMealsService.resolveFoods` and `RecipeIngredientFoodsService.build` into the single existing service they can share (AUD-039, no new abstraction). Done: T068 passes with constant counts; responses identical; measurements after recorded.
- [X] T070 [US3] [AUD-028] (after T069) RED/GREEN (structural): `EXPLAIN` before/after on a seeded disposable database for the `nutrition_entries (userId, consumedAt)` and, only if still needed after T069, hydration entry time queries; add the additive index migration in `prisma/schema.prisma` and `prisma/migrations/`. Done: migration applies on the disposable database; `EXPLAIN` uses the index; evidence in `verification.md`. Applies to any configured database (all disposable). **PARTIAL (2026-12-09)**: migration `20261209120000` delivered (commit a7c8fd4); EXPLAIN and apply on the disposable database pending (needs the owner to run it or allow the env, see verification.md). **DONE (2026-12-09)**: migration applied on the test database; planner uses `nutrition_entries_user_id_consumed_at_idx` (EXPLAIN on a near-empty table with seqscan disabled, so cost evidence is weak).
- [X] T071 [P] [US3] [AUD-026] RED: tests for weight and measurement evolution, nutrition entries range, diets, recipes and workout plans listing (`src/modules/weight-log/`, `src/modules/body-measurement/`, `src/modules/nutrition/nutrition-entry/`, `src/modules/diet/`, `src/modules/workout/workout-plan/`) that an unbounded request is rejected or paginated (≤ 366 days; page-size bounds fixed in a note under `research.md` R6 before coding, since R6 gives no page size — **approved by the owner 2026-12-09**: date-based lists (weight and measurement evolution, nutrition entries) ≤ 366 days per request; item lists (diets, recipes, workout plans) paginated, default 20, maximum 50). Done: fail today.
- [X] T072 [US3] [AUD-026] GREEN: enforce the bounded range or pagination per endpoint; document each route in `contracts/api-changes.md` (route, parameters, defaults, app action). Done: T071 passes; no listed endpoint can return an unbounded item count (PF-003).

**Checkpoint 5.3** — Gates; e2e when unblocked; query counts constant; `EXPLAIN` evidence; contracts rows AUD-022/023/026 present; response bodies of unchanged routes identical.

### 5.4 Architecture, safety net and operations

- [X] T073 [P] [US3] [AUD-030] Add integration tests (disposable database, **BLOCKED by T003**) for every Prisma repository changed in phases 4–5 (hydration, nutrition-entry, diet/meal, workout-session, weight-log, body-measurement, auth/user repos touched) under their `infra/repositories/*.spec.ts`; then add tests for the remaining untested repositories by ascending risk. Done: every repository touched by a task above has a test; total coverage ≥ baseline; unreachable repositories listed in `verification.md`. **BLOCKED (2026-12-09)**: no repository integration-test harness exists and the disposable database is not reachable from the agent sandbox (env sourcing blocked; e2e hung). Needs the owner to run or allow it. **PARTIAL (2026-12-09)**: `pnpm test:integration` exists (8 suites, 18 tests): hydration entry, completed workout session, workout day, weight log, nutrition log, body measurement, diet and the Redis blacklist. Missing: nutrition-entry, meal, recipe, workout-plan, user and the remaining repositories. **DONE (2026-12-09)**: integration specs now cover hydration entry, completed and plan workout sessions, workout day, workout plan, weight log, nutrition log, nutrition entry, body measurement, diet, meal, recipe, user and the Redis blacklist (14 suites, 40 tests, stable over 3 runs). Repositories not listed have no spec and are recorded in `verification.md`.
- [X] T074 [P] [US3] [AUD-035] RED: unit test for an env `validate` function used by `ConfigModule` in `src/app.module.ts` (new file under `src/infra/config/`, `class-validator`, research.md R10): missing required variable → error naming it; optional integrations (S3, social, weather, USDA) stay optional; complete env passes. Done: fails because nothing validates.
- [X] T075 [US3] [AUD-035] GREEN: implement the validation, replace `process.env` casts in `src/modules/auth/http/strategies/jwt.strategy.ts` where trivial, and fix the `.env.example` comment that contradicts `envFilePath`. Done: T074 passes; startup with missing and complete env verified.
- [X] T076 [P] [US3] [AUD-034] RED: tests for JSON logging with a request id from `nestjs-cls`, a health check that reports a down database or Redis, and `enableShutdownHooks` in `src/main.ts` (confirm `ConsoleLogger({ json: true })` exists in the installed Nest 11 via Context7, R5). Done: fail today. No monitoring service is added (Q-09).
- [X] T077 [US3] [AUD-034] GREEN: implement in `src/main.ts`, `src/app.module.ts`, `src/app.controller.ts`/`app.service.ts` (health). Done: T076 passes; log lines carry the request id and no personal data.
- [X] T078 [US3] [AUD-031] (structural, Q-08 approved) Capture response snapshots of every route affected by the layering refactor (via existing controller/e2e tests or a one-off script in the scratchpad) and the list of HTTP imports in `application/` and `domain/`. Done: snapshots stored outside the repo; baseline import count = 117 files.
- [X] T079 [US3] [AUD-031] Move error base classes from `src/http/errors/*.ts` to `src/shared/errors/` and update all imports (mechanical; `src/shared/errors/app.error.ts` already exists). Done: typecheck passes; test assertions unchanged.
- [X] T080 [P] [US3] [AUD-031] Remove presenter calls from use cases, one commit per group: (a) auth, user, mail, upload, profile, onboarding, health-profile; (b) diet (diet, meal, recipe, meal-planner); (c) food, nutrition, macro-target; (d) hydration, weather, step-count; (e) weight-log, body-measurement, workout. Use cases return entities, controllers present them. Done per group: response snapshots byte-identical; tests unchanged in assertions (controller specs may gain presenter calls); group-level import search empty.
- [X] T081 [US3] [AUD-031] Verify `grep -rnE "http/|\.presenter'" src/modules/*/application src/modules/*/domain` returns nothing, and nothing imports `src/http/errors`. Done: empty output recorded.
- [X] T082 [P] [US3] [AUD-032] Replace the `FoodPresenter` import in `src/modules/nutrition/nutrition-entry/infra/repositories/prisma-nutrition-entry.repository.ts` and the Prisma types exposed by `src/modules/macro-target/application/services/macro-target.service.ts`, `add-nutrition-entry.use-case.ts` and repository contracts with domain types. Structural. Done: `grep -r "generated/prisma" src/modules/*/application src/modules/*/domain` empty; tests pass.
- [X] T083 [US3] [AUD-033] (after T079–T082) Set `strict: true` in `tsconfig.json` (measure errors first; DTO properties may need `!`; do not suppress with `any` or ignore comments). Done: `pnpm typecheck` passes with strict on; no new `@ts-ignore`/`biome-ignore`.
- [X] T084 [US3] [AUD-036] (last of this group) Add error-response decorators (statuses and codes) to every route's controller; check that generated OpenAPI lists them (script in scratchpad counting error responses over the 87 routes). Done: every route documents its error statuses; Swagger build succeeds.

**Checkpoint 5.4** — Gates; e2e when unblocked; boundary searches empty; strict typecheck; coverage ≥ baseline; startup tests for AUD-035; contracts file reflects every change.

### 5.5 Maintainability

- [X] T085 [US3] [AUD-038] Reference check (grep and typecheck) for `TransactionContextService.set/clear` (`src/infra/database/services/transaction-context.service.ts`), `MealRepository.create`, `HydrationLogRepository.findOne`, and the columns `users.last_weight_reminder_sent_at` and `hydration_logs.climate_notified_at` in `src/` and `prisma/`. Done: result per symbol in `verification.md`; anything still referenced is kept.
- [X] T086 [US3] [AUD-038] Delete the unreferenced code and its mocks/specs. Done: typecheck, tests and build pass.
- [X] T087 [US3] [AUD-038] Drop the two columns through a Prisma migration (owner approved in Q-10) in `prisma/schema.prisma` and `prisma/migrations/`. Done: migration applies on the disposable database. Approved for every configured database, all disposable per the owner (2026-12-09); still run it only after the reference check in T085.
- [X] T088 [US3] [AUD-040] Check that tests cover both workout session repositories (`WorkoutSessionRepository`, `CompletedWorkoutSessionRepository`, *(locate)*); merge only if they do, otherwise record Deferred with the reason. Done: either merged with tests unchanged in assertions, or disposition recorded. **DEFERRED (2026-12-09)**: neither session repository has a repository test, so merging would be unprotected; see verification.md. **DEFERRED, owner-accepted (2026-12-09)**: both repositories now have specs, but they return different entities (`WorkoutSession`, `CompletedWorkoutSession`) used by hydration and nutrition; merging changes spec assertions. See `verification.md`.
- [X] T089 [P] [US3] [AUD-042] RED/GREEN (structural): replace `pnpm dlx tsx` in `prisma.config.ts` with the installed `ts-node`. Done: the seed runs offline against a disposable database (**BLOCKED by T003 for execution**).
- [X] T090 [US3] [AUD-041] Inventory every naming inconsistency (singular `weight-log` vs `weight-logs`, `me/...` vs `.../me`, ids in query on `DELETE diets/me` and `DELETE hydration-entries/me`, verb paths such as `activate`) into a table in `contracts/api-changes.md` with old route → new route per module. Done: table complete; the owner decision (Q-11: fix all) recorded.
- [X] T091 [US3] [AUD-041] **Last change of the work.** RED then GREEN per module, in this order, one module per commit: weight-log, hydration, diet, workout, then the rest from T090. RED: controller/e2e tests expect the new routes. GREEN: update controllers and Swagger, no alias unless the owner asks. Done per module: tests pass; contracts note lists the migration for the mobile app.
- [X] T092 [P] [US3] [RSK-05] [RSK-11] [RSK-10] Confirmation tests (**BLOCKED by T003**): concurrent recipe/diet total updates; workout days created together keep a stable order; `prisma-nutrition-log.repository.ts` uses `this.db`. Done: each risk becomes Confirmed (add AUD finding, then RED/GREEN tasks here) or Rejected. RSK-10 is fixed with a one-line change whenever that file is already being edited. **BLOCKED (2026-12-09)**: needs the integration harness and Redis; not started. **DONE (2026-12-09)**: RSK-10 fixed (`this.db`); RSK-11 confirmed and fixed (days ordered by `weekDay, id`, int-spec); RSK-05 analysed, see verification.md.
- [X] T093 [P] [US3] [RSK-06] [RSK-07] Load test with `autocannon` (dev dependency, approved Q-05) on synthetic data in a disposable database for the common operations at the design load, including `POST /diets/portions` and the crons; target p95 ≤ 500 ms (PF-005); external-service routes assessed separately. Done: measurements in `verification.md`; add the dev dependency only here; a miss becomes a finding. **BLOCKED (2026-12-09)**: needs a reachable disposable database for synthetic load; not started. **PARTIAL (2026-12-09)**: `autocannon` added; 3 GET routes measured (p97.5 ≤ 186 ms, 80 requests, empty account); `POST /diets/portions`, crons and the design load not measured. **DONE (2026-12-09)**: `POST /diets/portions` measured on synthetic data (see `verification.md`); crons not measured, recorded as a remaining risk in T102.
- [X] T094 [P] [US3] [RSK-04] [RSK-08] [RSK-09] Write the dispositions: RSK-04 Accepted risk (single instance, owner approved); RSK-08 and RSK-09 Accepted risk or Deferred with owner approval. Done: dispositions in `verification.md` with the justification; no code changes.

**Checkpoint 5 (end)** — Gates; e2e when unblocked; every AUD, RSK-01/02 task closed or dispositioned; all contract rows reconciled.

---

## Phase 6: Final validation

- [X] T095 Run the complete verification suite: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:cov`, `pnpm build`, `pnpm audit --prod`, `pnpm test:e2e` (**BLOCKED by T003**), and the quickstart scenarios. Done: one table compares baseline vs final (FR-017); coverage ≥ 53.51 / 47.22 / 53.2 / 52.72 %. **PARTIAL (2026-12-09)**: all commands ran and the comparison table is in `verification.md` ("Closing lot"); e2e 4 suites / 20 tests; quickstart scenarios run except lactose, same-name meals and stopping Redis. Coverage 68.43 / 63.37 / 58.06 / 68.43. **DONE (2026-12-09)**: all gates re-run after the last lot; three quickstart scenarios not run end to end, listed in T102.
- [X] T096 Reconcile findings: for each of the 42 AUD, RSK-01…11 and IMP-01…06 record one disposition (Fixed, Rejected, Deferred, Accepted risk, Declined) with justification and a verification reference; IMP-* are Declined unless the owner approved one. Done: zero findings without a disposition (SC-002, SC-003); Deferred/Accepted risk carry owner approval. **DONE (2026-12-09)**: owner approved all proposed dispositions.
- [X] T097 Check that each behavioral correction has a RED run recorded that failed for the right reason and a GREEN run (SC-004). Done: table complete; any gap is reopened.
- [X] T098 Identify unresolved and newly discovered issues (from T009, T092, T093 and fixes) and add them to `findings.md`. Done: list present, even if empty.
- [X] T099 Verify audit coverage across every inventory item and the 12 dimensions with final results (SC-001). Done: coverage matrix in `verification.md` has no blank cell.
- [X] T100 Confirm constitution (I–IX) and project-rule compliance: `.claude/rules/*`, one function per file, transactions in the repository, no suppressed lint/type checks, commits follow the authorization above (no push, no skipped hooks). Re-run the Constitution Check table of plan.md with final results. Done: each principle PASS, or PARTIAL/deviation listed in Complexity Tracking (VIII external monitoring and at-rest encryption).
- [X] T101 Confirm SC-006 and SC-007: every breaking change has a finding and a migration note in `contracts/api-changes.md`; no new product feature (the only addition is the Q-07 warning field) or unapproved architectural change. Done: list recorded.
- [X] T102 Document remaining risks and justified exceptions (unverified p95 if load test not run, e2e not run if T003 stayed blocked, un-applied destructive migration, Accepted risks). Done: section in `verification.md` signed off by the owner. **DONE (2026-12-09)**: owner approved; section added to `verification.md`.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 (T010 gate) → Phase 3 → Phase 4 → Phase 5 → Phase 6.
- Inside every pair: RED before GREEN. [P] RED tasks of different findings may run together; GREEN tasks touching the same file (e.g. `jwt.strategy.ts` in T020/T047) run in order.
- Specific order: T024 (AUD-006) before T026 (AUD-003) before T039 (AUD-008); T020 before T046–T047; T069 before T070; T079 before T080; T080–T082 before T083; T084 after all behavior tasks; T091 last; T093 after T069/T070.
- Blocked chain: T003 is unblocked; it still has to be recorded before (T013, T037, T052c, T054, T068 integration, T073, T089, T092, T095); T010 gates everything after Phase 2; T035 is deferred by the owner; T087 is no longer blocked.
- Optional shortcut from plan.md: T027–T028 (AUD-022, two-line fix) may move to the start of Phase 4 if the owner wants.

## Parallel example

```text
Phase 2:    T005 | T006 | T007 | T008
Phase 4:    RED tasks T015 | T017 | T019 | T021 | T027 | T029 | T031 | T033   (different files)
Phase 5.2:  T050 | T052 | T054 | T056 | T058 | T060
```

## Implementation strategy

1. **MVP**: Phases 1–3 plus T015–T018 (AUD-001 Critical) — smallest increment that removes the one Critical defect. Then the rest of Phase 4 by severity.
2. Deliver by phase; run the checkpoint before starting the next phase.
3. Work stops at any blocked task and reports it; unblocked work continues.
4. Commits follow the rule in the TDD protocol; nothing is pushed.
