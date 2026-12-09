import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWorkoutStreakPeriodError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_STREAK_PERIOD"

  constructor() {
    super("A data inicial não pode ser posterior à data final")
  }
}
