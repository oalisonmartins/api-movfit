import { InvalidWorkoutSessionPeriodError } from "../errors/invalid-workout-session-period.error"
import { assertValidWorkoutSessionPeriod } from "./assert-valid-workout-session-period.validator"

const NOW = new Date("2026-01-17T12:00:00.000Z")
const HOUR_IN_MS = 3_600_000
const MINUTE_IN_MS = 60_000

describe("assertValidWorkoutSessionPeriod", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  const run = (startedAt: Date, completedAt: Date) => () => assertValidWorkoutSessionPeriod({ startedAt, completedAt })

  it("accepts a regular session and an old offline-synced one", () => {
    expect(run(new Date(NOW.getTime() - HOUR_IN_MS), NOW)).not.toThrow()
    expect(run(new Date("2025-06-01T10:00:00.000Z"), new Date("2025-06-01T11:00:00.000Z"))).not.toThrow()
  })

  it("rejects a session that ends before it starts", () => {
    expect(run(NOW, new Date(NOW.getTime() - 1))).toThrow(InvalidWorkoutSessionPeriodError)
  })

  it("rejects a completion more than 5 minutes in the future and tolerates clock skew up to 5 minutes", () => {
    const start = new Date(NOW.getTime() - HOUR_IN_MS)

    expect(run(start, new Date(NOW.getTime() + 5 * MINUTE_IN_MS))).not.toThrow()
    expect(run(start, new Date(NOW.getTime() + 5 * MINUTE_IN_MS + 1))).toThrow(InvalidWorkoutSessionPeriodError)
  })

  it("rejects a duration above 24 hours", () => {
    const completedAt = new Date("2025-06-02T12:00:00.000Z")

    expect(run(new Date(completedAt.getTime() - 24 * HOUR_IN_MS), completedAt)).not.toThrow()
    expect(run(new Date(completedAt.getTime() - 24 * HOUR_IN_MS - 1), completedAt)).toThrow(
      InvalidWorkoutSessionPeriodError,
    )
  })
})
