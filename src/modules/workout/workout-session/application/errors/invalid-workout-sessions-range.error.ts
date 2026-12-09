import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWorkoutSessionsRangeError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_SESSIONS_RANGE"

  constructor(maxRangeInDays: number) {
    super(`Informe um período válido de até ${maxRangeInDays} dias.`)
  }
}
