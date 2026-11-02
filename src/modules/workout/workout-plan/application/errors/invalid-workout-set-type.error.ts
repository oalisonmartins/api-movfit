import { BadRequestError } from "src/http/errors/bad-request.error"

export class InvalidWorkoutSetTypeError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_SET_TYPE"

  constructor() {
    super("Tipo de série inválido.")
  }
}
