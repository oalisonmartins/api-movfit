# Data Model: API Audit and Remediation

## Audit entities

| Entity | Fields | Notes |
|---|---|---|
| Finding | id (`AUD`/`RSK`/`IMP`), class, dimension, severity, affected, evidence, root cause, impact, correction, dependencies/risk, acceptance, disposition | Stored in [findings.md](./findings.md) |
| Question | id (`Q-`), question, recommendation, blocked findings, answer | Same file |
| Verification record | check, baseline result, final result | Baseline in [plan.md](./plan.md#baseline-2026-12-09) |

**Finding states**: Open → Fixed | Rejected | Deferred | Accepted risk | Declined (FR-016). A risk that a
test reproduces becomes an `AUD` finding; one it refutes becomes Rejected.

## Product schema changes

| Change | Finding | Destructive |
|---|---|---|
| Add index on `nutrition_entries (user_id, consumed_at)` | AUD-028 | No |
| Add index on hydration entry time, only if still needed after AUD-027 | AUD-028 | No |
| Drop `last_weight_reminder_sent_at`, `climate_notified_at` | AUD-038 | **Yes**, not planned unless Q-10 |
| Timestamps on `nutrition_entries`; `Restrict` on food references | IMP-02, IMP-04 | No, approval needed |

No other schema change is planned. Existing rows that break a new validation rule are not rewritten.

## Invariants the corrections enforce

- A read never creates rows outside the accepted date window (AUD-001).
- Hydration `totalConsumedInMl` equals the sum of its entries (AUD-018).
- Body data is positive, within range and never dated in the future (AUD-014, 016).
- A `null` never replaces a non-nullable value (AUD-015).
- A single-use token is consumed once (AUD-009).
- Meal names are unique per diet and reported as a client error (AUD-017).
- A missing nutrient is `null`; a zero nutrient is `0` (AUD-019).
