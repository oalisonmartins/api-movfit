import { UnauthorizedError } from "src/http/errors/unauthorized.error"

export class InvalidJsonWebTokenError extends UnauthorizedError {
  readonly code = "INVALID_JSON_WEB_TOKEN"

  constructor() {
    super("Seu token JWT é inválido.")
  }
}
