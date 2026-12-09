import { BadRequestError } from "src/shared/errors/bad-request.error"

export class WorkoutStreakPeriodTooLongError extends BadRequestError {
  readonly code = "WORKOUT_STREAK_PERIOD_TOO_LONG"

  constructor(maxDays: number) {
    super(`O período não pode ultrapassar ${maxDays} dias`)
  }
}
