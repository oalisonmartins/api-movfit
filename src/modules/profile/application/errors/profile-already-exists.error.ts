import { ConflictError } from "src/shared/errors/conflict.error"

export class ProfileAlreadyExistsError extends ConflictError {
  readonly code = "PROFILE_ALREADY_EXISTS"

  constructor() {
    super("Você já tem um perfil definido.")
  }
}
