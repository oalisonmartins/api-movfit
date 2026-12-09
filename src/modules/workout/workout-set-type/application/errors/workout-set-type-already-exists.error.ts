import { ConflictError } from "src/shared/errors/conflict.error"

export class WorkoutSetTypeAlreadyExistsError extends ConflictError {
  readonly code = "WORKOUT_SET_TYPE_ALREADY_EXISTS"

  constructor() {
    super("Já existe um tipo de série com esse nome.")
  }
}
