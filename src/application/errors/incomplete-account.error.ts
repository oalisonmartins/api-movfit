import { AuthorizationError } from "src/shared/errors/authorization.error"

export class IncompleteAccountError extends AuthorizationError {
  readonly code = "INCOMPLETE_ACCOUNT"

  constructor() {
    super("Conta do usuário incompleta.")
  }
}
