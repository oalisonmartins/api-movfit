# Quickstart: validating the remediation

## Prerequisites
- Node 24, pnpm 12.18.0, `pnpm install`.
- For e2e and integration: a **disposable** database in `TEST_DATABASE_URL` and a Redis you can write to. Tests apply migrations and delete users. Never point them at shared or production data (SP-002).

## Gates (every phase)

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:cov
pnpm build
pnpm audit --prod
pnpm test:e2e   # disposable database only
```

Compare with the [baseline](./plan.md#baseline-2026-12-09). Expected at the end: all pass, coverage not
lower, no critical or high advisory without a disposition.

## End-to-end scenarios (synthetic user)

| Scenario | Expected |
|---|---|
| Ask for 1,000 years of hydration logs | 400, no row created |
| Call a protected route with the refresh token | 401 |
| Refresh the same token twice in parallel | one 200, one 401 |
| Send a forged `X-Forwarded-For` on sign-in repeatedly | 429 |
| `GET foods?limit=1000000` | 400 |
| Declare allergy "lactose", ask for diet portions | no suggested food tagged with lactose |
| `PATCH profiles/me` with `height: null` | 400, height unchanged |
| Log weight dated next year | 400, profile weight unchanged |
| Create a diet with two meals of the same name | 400/409 with a code |
| `PATCH workouts/preferences/me` with `trainingStyle` | value persisted and returned |
| Stop Redis, call the health check | unhealthy |

Per-finding acceptance criteria: [findings.md](./findings.md). Contract changes:
[contracts/api-changes.md](./contracts/api-changes.md).
