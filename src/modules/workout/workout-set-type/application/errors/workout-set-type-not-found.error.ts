import { NotFoundError } from "src/shared/errors/not-found.error"

export class WorkoutSetTypeNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_SET_TYPE_NOT_FOUND"

  constructor() {
    super("Tipo de série não encontrado.")
  }
}
