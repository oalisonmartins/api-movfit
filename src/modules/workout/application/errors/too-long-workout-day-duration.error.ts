import { BadRequestError } from "src/shared/errors/bad-request.error"

export class TooLongWorkoutDayDurationError extends BadRequestError {
  readonly code = "TOO_LONG_WORKOUT_DAY_DURATION"

  constructor() {
    super("Treino com duração muito longa.")
  }
}
