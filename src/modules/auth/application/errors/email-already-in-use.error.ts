import { ConflictError } from "src/shared/errors/conflict.error"

export class EmailAlreadyInUseError extends ConflictError {
  readonly code = "EMAIL_ALREADY_IN_USE"

  constructor() {
    super("Este e-mail já está em uso.")
  }
}
