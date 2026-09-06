import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class ExpiredJsonWebTokenError extends UnauthorizedError {
  readonly code = "EXPIRED_JSON_WEB_TOKEN"

  constructor() {
    super("Seu token JWT expirou.")
  }
}
