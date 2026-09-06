import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class RevokedJsonWebTokenError extends UnauthorizedError {
  readonly code = "REVOKED_JSON_WEB_TOKEN"

  constructor() {
    super("Seu token JWT foi revogado.")
  }
}
