# Research: API Audit and Remediation

No `NEEDS CLARIFICATION` remains in the Technical Context. Business choices still open are in
[findings.md](./findings.md#open-questions-for-the-owner); each blocks only the findings it names.

## R1. Token types (AUD-002)
- **Decision**: add a type claim (`access` | `refresh`) next to the existing `purpose` claim and require it at each consumer.
- **Rationale**: smallest change with the current JWT service.
- **Alternatives**: separate secrets or audiences per type (more configuration); opaque refresh tokens (redesign).

## R2. Trusted proxy (AUD-003)
- **Decision**: pass an IP/CIDR list from the environment to Fastify `trustProxy`.
- **Rationale**: Fastify 5.12 docs: `true` trusts every proxy; hop-count trust is disabled because direct clients could spoof it.
- **Alternatives**: custom trust function (unneeded); reading provider-specific headers (hosting unknown).

## R3. Single-use tokens (AUD-009)
- **Decision**: replace `has` + `add` with one set-if-absent with expiry in the blacklist contract (Redis `SET ... NX EX`). Confirm the ioredis signature with Context7 when implementing.
- **Alternatives**: lock or Lua script (more moving parts).

## R4. Unique violations (AUD-017)
- **Decision**: explicit domain checks where the conflict is deterministic (meal names); one infrastructure-level mapping of Prisma `P2002` to a `ConflictError` for races. Confirm the Prisma 7 adapter error shape with Context7 and a test.
- **Alternatives**: try/catch in each repository (duplication); serializable transactions (retries, slower).

## R5. Structured logs (AUD-034)
- **Decision**: built-in Nest `ConsoleLogger({ json: true })` plus a request id from `nestjs-cls`.
- **Rationale**: NestJS docs; no new dependency. Check the option exists in the installed 11.x before relying on it.
- **Alternatives**: pino (new dependency).

## R6. Validation limits
Proposed values (Q-06). None is taken from an existing product rule except the 366 days of workout sessions.
Check them against what the app sends.

| Field | Proposal |
|---|---|
| Date range (hydration, nutrition, evolutions) | ≤ 366 days; hydration `to` ≤ today + 31 |
| Food `limit` / `offset` | 1–50 / 0–10,000 |
| Body weight | 20–500 kg |
| Height | 50–280 cm |
| Age from `birthDate` | 10–120 years, never future |
| Hydration entry | 1–5,000 ml; `consumedAt` ≤ now + 5 min |
| Workout session | `completedAt` ≤ now + 5 min; duration ≤ 24 h |

**Collection bounds (AUD-026, approved by the owner on 2026-12-09)**: date-based lists (weight and measurement evolution, nutrition entries) accept at most 366 days per request (`to` defaults to today, `from` to 365 days before `to`); item lists (diets, recipes, workout plans) are paginated with `limit` 1-50 (default 20) and `offset` 0-10,000 (default 0), response `pagination: { limit, offset, hasMore }`.
| Meals / foods per meal / recipes per meal | ≤ 12 / ≤ 30 / ≤ 10 |
| Recipe ingredients | ≤ 50 |
| Workout days / exercises per day / sets | ≤ 7 / ≤ 30 / ≤ 20 |
| Names / free text | ≤ 100 / ≤ 1,000 characters |
| Allergies, restrictions | ≤ 30 items of ≤ 60 characters |
| `mealsPerDay` | 1–12 |
| Password | ≤ 72 bytes |

## R7. Persistence tests (AUD-030)
- **Decision**: Jest against a disposable PostgreSQL database, same stack as e2e (Q-04).
- **Alternatives**: mocking Prisma (cannot prove constraints or transactions); Testcontainers (new dependency, and the Neon adapter may not connect to a plain server; not verified).

## R8. Layering (AUD-031)
- **Decision**: move error base classes to `shared/errors`, then move presenter calls to controllers one module per commit.
- **Alternatives**: mapping layer between application and HTTP errors (more code for the same result).

## R9. Performance proof (PF-004, PF-005)
- **Decision**: query counts and `EXPLAIN` for each fix; p95 under load only with an approved tool (Q-05) against seeded synthetic data.
- **Alternatives**: timing single requests (does not represent 10,000 daily users).

## R10. Environment validation (AUD-035)
- **Decision**: `ConfigModule` `validate` function built with the installed `class-validator`.
- **Alternatives**: Joi or Zod (new dependency).
