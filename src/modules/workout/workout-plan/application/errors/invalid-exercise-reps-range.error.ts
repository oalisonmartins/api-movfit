import { BadRequestError } from "src/http/errors/bad-request.error"

export class InvalidExerciseRepsRangeError extends BadRequestError {
  readonly code = "INVALID_EXERCISE_REPS_RANGE"

  constructor() {
    super("Exercício com faixa de repetições inválida")
  }
}
