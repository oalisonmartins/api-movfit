import { UnauthorizedError } from "src/shared/errors/unauthorized.error"

export class ExpiredJwtError extends UnauthorizedError {
  readonly code = "EXPIRED_JWT"

  constructor() {
    super("Token JWT expirado.")
  }
}
