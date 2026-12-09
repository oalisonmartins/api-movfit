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
| AUD-016 | `POST weight-log`, `POST body-measurement-log` | 400 `LOG_DATE_IN_FUTURE` (date after today in the user time zone); weight log also 400 `INVALID_WEIGHT` (20-500 kg) | Do not send future dates |
| AUD-020 | workout session complete/sync | 400 `INVALID_WORKOUT_SESSION_PERIOD` also for completion more than 5 min in the future or duration above 24 h | Send real timestamps |
| AUD-017 | diet create/update, diet plan preview, any create route | 409 `DUPLICATED_MEAL_NAME` for two meals of one diet with the same name (ignoring case and spaces); a race on any unique constraint is 409 `UNIQUE_CONSTRAINT_VIOLATION` instead of 500; concurrent sync of one workout session `clientId` returns the stored session | Handle the conflict codes |
| AUD-018 | `POST hydration-entries`, `PATCH hydration-entries/:id` | 400 `INVALID_HYDRATION_ENTRY` for an amount outside 1-5,000 ml (after unit conversion) or `consumedAt` more than 5 min in the future; concurrent first writes of a day no longer fail | Send amounts and times within the limits |
| AUD-021 | diet, recipe, diet-preference, workout plan and workout-preference writes | 400 for more than 12 meals, 30 foods per meal, 10 recipes per meal, 50 ingredients, 7 workout days, 30 exercises per day, 30 allergies/restrictions (60 characters each), names over 100 or free text over 1,000 characters, `mealsPerDay` outside 1-12, negative `availableTimePerDayInSeconds` | Respect the limits |
| AUD-022 | `PATCH workouts/preferences/me` | `trainingStyle`, `weeklyCardioMinutes` now saved | None |
| AUD-023 | workout plan update | 400 when training days exceed availability | Handle code |
| AUD-026 | `GET weight-logs/me/evolution`, `GET body-measurements/me/evolution` | `from`/`to` optional as before: `to` defaults to today (UTC day), `from` to 365 days before `to`. 400 `INVALID_DATE_RANGE` for inverted ranges or more than 366 days (inclusive). Before, no `from`/`to` returned the whole history | Send an explicit window (<= 366 days) and request older windows separately; history older than a year is no longer in the default response |
| AUD-026 | `GET nutrition-entries/me` | `from`/`to` stay required; 400 `INVALID_DATE_RANGE` for inverted ranges or more than 366 days | Request <= 366 days per call |
| AUD-026 | `GET diets/me`, `GET recipes/me`, `GET workouts/plans/me` | Paginated with `limit` (1-50, default 20) and `offset` (0-10,000, default 0), newest first; 400 outside the bounds. The list key (`diets`, `recipes`, `workoutPlans`) keeps its name and holds only the page; new additive field `pagination: { limit, offset, hasMore }` (`hasMore` is true when another page exists). Before, every item was returned | Read `pagination.hasMore` and request the next page with `offset += limit` (infinite scroll); do not assume the list is complete. `.../me/active` routes are unchanged |
| AUD-041 | naming | Only if chosen in Q-11 | Per item |
| AUD-034 | `GET /` (health, public) | Body is now `{ health, database, redis }` (`"up"`/`"down"`, no error detail); 503 with `health: false` when the database or Redis does not answer within 3 s. Logs are JSON with a server-generated `requestId` | Treat 503 as unhealthy |
| AUD-035 | none (startup) | The API refuses to boot, naming the variable, when a required environment variable is missing or empty | None (deploy config) |
