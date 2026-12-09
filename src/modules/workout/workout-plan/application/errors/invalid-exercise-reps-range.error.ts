import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidExerciseRepsRangeError extends BadRequestError {
  readonly code = "INVALID_EXERCISE_REPS_RANGE"

  constructor() {
    super("Exercício com faixa de repetições inválida")
  }
}
