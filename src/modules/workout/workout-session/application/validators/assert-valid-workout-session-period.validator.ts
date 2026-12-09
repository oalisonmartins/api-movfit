import { InvalidWorkoutSessionPeriodError } from "../errors/invalid-workout-session-period.error"

const CLOCK_TOLERANCE_IN_MS = 5 * 60 * 1000
const MAX_DURATION_IN_MS = 24 * 60 * 60 * 1000

interface AssertValidWorkoutSessionPeriodInput {
  startedAt: Date
  completedAt: Date
}

export const assertValidWorkoutSessionPeriod = ({
  startedAt,
  completedAt,
}: AssertValidWorkoutSessionPeriodInput): void => {
  const durationInMs = completedAt.getTime() - startedAt.getTime()
  const isInFuture = completedAt.getTime() > Date.now() + CLOCK_TOLERANCE_IN_MS

  if (durationInMs < 0 || durationInMs > MAX_DURATION_IN_MS || isInFuture) {
    throw new InvalidWorkoutSessionPeriodError()
  }
}
