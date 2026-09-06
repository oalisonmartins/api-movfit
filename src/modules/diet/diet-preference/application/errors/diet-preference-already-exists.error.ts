import { ConflictError } from "src/http/errors/conflict.error"

export class DietPreferenceAlreadyExistsError extends ConflictError {
  readonly code = "DIET_PREFERENCE_ALREADY_EXISTS"

  constructor() {
    super("Preferências alimentares já definidas.")
  }
}
