import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class ExpiredJwtError extends UnauthorizedError {
  readonly code = "EXPIRED_JWT"

  constructor() {
    super("Token JWT expirado.")
  }
}
