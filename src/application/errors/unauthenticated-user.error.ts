import { UnauthorizedError } from "src/shared/errors/unauthorized.error"

export class UnauthenticatedUserError extends UnauthorizedError {
  readonly code = "UNAUTHENTICATED_USER"

  constructor() {
    super("Usuário não autenticado.")
  }
}
