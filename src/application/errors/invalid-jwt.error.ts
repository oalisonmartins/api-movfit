import { UnauthorizedError } from "src/shared/errors/unauthorized.error"

export class InvalidJwtError extends UnauthorizedError {
  readonly code = "INVALID_JWT"

  constructor() {
    super("Token JWT inválido.")
  }
}
