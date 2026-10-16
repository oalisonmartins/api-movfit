import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class InvalidJwtError extends UnauthorizedError {
  readonly code = "INVALID_JWT"

  constructor() {
    super("Token JWT inválido.")
  }
}
