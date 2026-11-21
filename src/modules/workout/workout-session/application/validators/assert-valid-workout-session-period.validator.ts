import { InvalidWorkoutSessionPeriodError } from "../errors/invalid-workout-session-period.error"

interface AssertValidWorkoutSessionPeriodInput {
  startedAt: Date
  completedAt: Date
}

export const assertValidWorkoutSessionPeriod = ({
  startedAt,
  completedAt,
}: AssertValidWorkoutSessionPeriodInput): void => {
  if (completedAt.getTime() < startedAt.getTime()) {
    throw new InvalidWorkoutSessionPeriodError()
  }
}
