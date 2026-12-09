import { UnauthorizedError } from "src/shared/errors/unauthorized.error"

export class RevokedJwtError extends UnauthorizedError {
  readonly code = "REVOKED_JWT"

  constructor() {
    super("Token JWT revogado.")
  }
}
