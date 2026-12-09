import { ConflictError } from "src/shared/errors/conflict.error"

export class WorkoutPreferenceAlreadyExistsError extends ConflictError {
  readonly code = "WORKOUT_PREFERENCE_ALREADY_EXISTS"

  constructor() {
    super("Você já tem preferências de treino definidas.")
  }
}
