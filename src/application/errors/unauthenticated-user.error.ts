import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class UnauthenticatedUserError extends UnauthorizedError {
  readonly code = "UNAUTHENTICATED_USER"

  constructor() {
    super("Usuário não autenticado.")
  }
}
