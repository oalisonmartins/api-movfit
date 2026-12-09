# Contract Changes: migration note for the mobile app

The error body stays `{ error, status, message, code }`. Routes and `v1` stay. These are the planned
observable changes; update this file when each one lands. New code names are fixed in the Red test.

| Finding | Routes | Change | App action |
|---|---|---|---|
| AUD-001 | `GET hydration-logs/me`, `hydration-entries/me` | 400 `INVALID_HYDRATION_RANGE` for inverted ranges, ranges above 366 days, or `to` beyond today + 31 days | Request ≤ 366 days ending ≤ today + 31 |
| AUD-002 | all authenticated, `auth/refresh`, `auth/signout` | Tokens carry a `type` claim: refresh token as access, access token on `auth/refresh`, or swapped signout tokens → 401 `INVALID_JWT`; tokens issued before the change (no `type`) are invalid | Sign in again |
| RSK-01 | `auth/social` | Social sign-in with an e-mail already registered by password links the provider, clears the password hash and revokes the user's tokens (other sessions get 401); e-mail/password sign-in then fails with 401 `INVALID_EMAIL_OR_PASSWORD` | Tell the user to reset the password (forgot password) to use e-mail login again |
| AUD-003/008 | all | `TRUST_PROXY` is an IP/CIDR list (`true` is rejected at boot); `X-Forwarded-For` from other peers no longer sets the client IP. 429 can now be returned before authentication: a per-IP limit (300 requests/min) applies to every request, including those with an invalid token | Handle 429 |
| AUD-004 | `GET foods` | 400 for `limit` outside 1–50 or `offset` outside 0–10,000 | Page within bounds |
| AUD-005 | diet plan preview (`plan-diet-portions`) | New additive field `unrecognizedLabels: string[]` (allergies/restrictions the planner does not recognise); more pt/en/es labels now exclude foods | Warn the user about the listed labels |
| AUD-009 | `auth/refresh`, `auth/reset-password` | Parallel reuse of one token → 401 on the second (single atomic claim) | Serialize refresh |
| AUD-011 | diet create/update, meal recipes | 400 `UPLOADED_IMAGE_NOT_OWNED` for another user's or external image URLs in inline recipe covers | Upload first |
| RSK-02 | workout plan create/update | 400 `UPLOADED_IMAGE_NOT_OWNED` for a day `coverImageUrl` that is another user's or external (an unchanged stored cover is still accepted); uploaded day covers are no longer deleted by the orphan-image cleanup | Upload first |
| AUD-012 | `auth/signout` | Tokens whose subject differs from the authenticated user → 401 `INVALID_JWT`, nothing revoked | Send the signed-in user's own tokens |
| AUD-013–016, 018, 020, 021 | write routes | 400 for out-of-range, `null`, future or oversized input | Respect [limits](../research.md#r6-validation-limits) |
| AUD-014 | `POST profile`, `PATCH profile`, `POST onboarding/complete` | 400 `INVALID_WEIGHT` (20-500 kg, also target), `INVALID_HEIGHT` (50-280 cm), `INVALID_BIRTH_DATE` (future or age outside 10-120); `language` must be `pt`/`en`/`es`, `locale` like `pt-BR` | Validate before sending |
| AUD-016 | `POST weight-logs` (was `weight-log`), `POST body-measurements/logs` | 400 `LOG_DATE_IN_FUTURE` (date after today in the user time zone); weight log also 400 `INVALID_WEIGHT` (20-500 kg) | Do not send future dates |
| AUD-020 | workout session complete/sync | 400 `INVALID_WORKOUT_SESSION_PERIOD` also for completion more than 5 min in the future or duration above 24 h | Send real timestamps |
| AUD-017 | diet create/update, diet plan preview, any create route | 409 `DUPLICATED_MEAL_NAME` for two meals of one diet with the same name (ignoring case and spaces); a race on any unique constraint is 409 `UNIQUE_CONSTRAINT_VIOLATION` instead of 500; concurrent sync of one workout session `clientId` returns the stored session | Handle the conflict codes |
| AUD-018 | `POST hydration-entries`, `PATCH hydration-entries/:id` | 400 `INVALID_HYDRATION_ENTRY` for an amount outside 1-5,000 ml (after unit conversion) or `consumedAt` more than 5 min in the future; concurrent first writes of a day no longer fail | Send amounts and times within the limits |
| AUD-021 | diet, recipe, diet-preference, workout plan and workout-preference writes | 400 for more than 12 meals, 30 foods per meal, 10 recipes per meal, 50 ingredients, 7 workout days, 30 exercises per day, 30 allergies/restrictions (60 characters each), names over 100 or free text over 1,000 characters, `mealsPerDay` outside 1-12, negative `availableTimePerDayInSeconds` | Respect the limits |
| AUD-022 | `PATCH workouts/preferences/me` | `trainingStyle`, `weeklyCardioMinutes` now saved | None |
| AUD-023 | workout plan update | 400 when training days exceed availability | Handle code |
| AUD-026 | `GET weight-logs/me/evolution`, `GET body-measurements/me/evolution` | `from`/`to` optional as before: `to` defaults to today (UTC day), `from` to 365 days before `to`. 400 `INVALID_DATE_RANGE` for inverted ranges or more than 366 days (inclusive). Before, no `from`/`to` returned the whole history | Send an explicit window (<= 366 days) and request older windows separately; history older than a year is no longer in the default response |
| AUD-026 | `GET nutrition-entries/me` | `from`/`to` stay required; 400 `INVALID_DATE_RANGE` for inverted ranges or more than 366 days | Request <= 366 days per call |
| AUD-026 | `GET diets/me`, `GET recipes/me`, `GET workouts/plans/me` | Paginated with `limit` (1-50, default 20) and `offset` (0-10,000, default 0), newest first; 400 outside the bounds. The list key (`diets`, `recipes`, `workoutPlans`) keeps its name and holds only the page; new additive field `pagination: { limit, offset, hasMore }` (`hasMore` is true when another page exists). Before, every item was returned | Read `pagination.hasMore` and request the next page with `offset += limit` (infinite scroll); do not assume the list is complete. `.../me/active` routes are unchanged |
| AUD-041 | naming | Owner decision Q-11: all naming inconsistencies fixed, no alias. Full table and per-module migration notes in [Route naming (AUD-041)](#route-naming-aud-041) | Per module, as each lands |
| AUD-034 | `GET /` (health, public) | Body is now `{ health, database, redis }` (`"up"`/`"down"`, no error detail); 503 with `health: false` when the database or Redis does not answer within 3 s. Logs are JSON with a server-generated `requestId` | Treat 503 as unhealthy |
| AUD-035 | none (startup) | The API refuses to boot, naming the variable, when a required environment variable is missing or empty | None (deploy config) |

## Route naming (AUD-041)

Decision Q-11 (owner, 2026-12-09): fix every naming inconsistency on `v1`, breaking the routes with no alias
(databases and app are pre-release). One module per commit, as the last change of Phase 5.

Conventions applied: (1) plural kebab-case resource nouns; (2) the `me` scope always follows the resource
(`<resources>/me/...`), never leads; (3) identifiers go in the path, never in the query or body; (4) state
changes are sub-resources of the entity (`activation`, `archival`) instead of verbs. Exempt: `auth/*`
(credential RPC), `diets/portions` (stateless preview), `uploads/images`, macro-target
`suggestions/:id/accept|reject` (decision commands on a suggestion). Status: `done` once the module commit lands.

| Module | Old route | New route | Status |
|---|---|---|---|
| weight-log | `POST weight-log` | `POST weight-logs` | done |
| weight-log | `GET weight-logs/me/evolution` | unchanged | - |
| hydration-entry | `DELETE hydration-entries/me?hydrationEntryId&hydrationLogId` | `DELETE hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId` | done |
| hydration-entry | `PATCH hydration-entries/me` (ids in body) | `PATCH hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId` (body: `amount`, `consumedAt`) | done |
| hydration-entry | `POST hydration-entries/me` | `POST hydration-entries` | done |
| hydration-entry | `GET hydration-entries/me` | unchanged | - |
| hydration-log | `GET hydration-logs/me/:date`, `.../progress`, `GET hydration-logs/me` | unchanged (handler order fixed so `progress` is not captured by `:date`) | done |
| diet | `DELETE diets/me?dietId` | `DELETE diets/me/:dietId` | done |
| diet | `PATCH diets/me/:dietId/activate` | `PUT diets/me/:dietId/activation` | done |
| diet | `PATCH diets/me/active` (deactivate) | `DELETE diets/me/active` | done |
| meal | `meals/me/:mealId/recipes[/:recipeId]` | unchanged | - |
| recipe | `PATCH recipes/me/:recipeId/archive` | `PUT recipes/me/:recipeId/archival` | done |
| recipe | `PATCH recipes/me/:recipeId/unarchive` | `DELETE recipes/me/:recipeId/archival` | done |
| workout-plan | `PATCH workouts/plans/me/:workoutPlanId/activate` | `PUT workouts/plans/me/:workoutPlanId/activation` | done |
| macro-target | `GET me/macro-target` | `GET macro-targets/me` | done |
| macro-target | `PATCH me/macro-target/settings` | `PATCH macro-targets/me/settings` | done |
| macro-target | `POST me/macro-target/suggestions/:suggestionId/accept\|reject` | `POST macro-targets/me/suggestions/:suggestionId/accept\|reject` | done |
| step-count | `PUT\|DELETE me/step-counts` | `PUT\|DELETE step-counts/me` | done |
| health-profile | `GET\|PUT\|DELETE me/health-profile` | `GET\|PUT\|DELETE health-profiles/me` | done |
| nutrition-log | `GET me/nutrition-logs/progress` | `GET nutrition-logs/me/progress` | done |
| nutrition-entry, profile, diet-preference, workout-preference, workout-session, workout-set-type, body-measurement, food, user, onboarding, upload, auth | - | unchanged | - |

### Migration for the mobile app

- weight-log: send `POST weight-logs` instead of `POST weight-log`. Body and response unchanged; the old path now returns 404.
- hydration: create with `POST hydration-entries` (no `/me`). Update and delete use the log and entry ids in the path
  (`hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId`); `hydrationEntryId` and `hydrationLogId` are no longer
  accepted in the query or body. Old `hydration-entries/me` `POST`, `PATCH` and `DELETE` return 404.
- diet: delete with `DELETE diets/me/:dietId` (id no longer in the query). Activate with `PUT diets/me/:dietId/activation`
  (was `PATCH .../activate`); deactivate with `DELETE diets/me/active` (was `PATCH diets/me/active`). Old paths return 404.
- recipe: archive with `PUT recipes/me/:recipeId/archival` (was `PATCH .../archive`); unarchive with
  `DELETE recipes/me/:recipeId/archival` (was `PATCH .../unarchive`).
- workout-plan: activate with `PUT workouts/plans/me/:workoutPlanId/activation` (was `PATCH .../activate`).
- macro-target: `me/macro-target...` is now `macro-targets/me...` (`GET macro-targets/me`, `PATCH macro-targets/me/settings`,
  `POST macro-targets/me/suggestions/:suggestionId/accept|reject`).
- step-count: `PUT|DELETE step-counts/me` (was `me/step-counts`).
- health-profile: `GET|PUT|DELETE health-profiles/me` (was `me/health-profile`).
- nutrition-log: `GET nutrition-logs/me/progress` (was `me/nutrition-logs/progress`).
- Open question (not changed): `GET me/export` in the user controller also leads with `me`, but is not in the table;
  left as is, owner to decide (`users/me/export`?).

## Execution additions (2026-12-09)

| Change | Finding | Migration note |
|---|---|---|
| Workout days of a plan are listed in week-day order (Monday to Sunday) instead of creation order | RSK-11 | Clients that relied on the order the days were sent in must sort by `weekDay`; the API now guarantees it |
| `GET /v1` health response is documented (`health`, `database`, `redis`) | AUD-046 | None |
| OpenAPI: global bearer security with `security: []` on the 8 public operations; `PATCH diet-preferences/me` documents 200 | AUD-044, AUD-045 | Documentation only; generated clients now send the token on protected routes |
| `POST /diets/portions` with many foods in one meal returns in bounded time (only the first 14 foods compare alternatives) | RSK-12 | Same response shape; portions beyond the 14th take their nearest household option |
