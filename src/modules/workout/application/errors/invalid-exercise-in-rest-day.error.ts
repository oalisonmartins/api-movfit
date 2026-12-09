import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidExerciseInRestDayError extends BadRequestError {
  readonly code = "INVALID_EXERCISE_IN_REST_DAY"

  constructor() {
    super("Exercício inválido em dia de descanso.")
  }
}
