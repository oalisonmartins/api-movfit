import { NotFoundError } from "src/shared/errors/not-found.error"

export class SystemWorkoutSetTypeNotFoundError extends NotFoundError {
  readonly code = "SYSTEM_WORKOUT_SET_TYPE_NOT_FOUND"

  constructor() {
    super("Tipo de série padrão não encontrado.")
  }
}
