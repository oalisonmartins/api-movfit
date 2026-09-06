import { BadRequestError } from "src/http/errors/bad-request.error"

export class InvalidEmailOrPasswordError extends BadRequestError {
  readonly code = "INVALID_EMAIL_OR_PASSWORD"

  constructor() {
    super("E-mail ou senha inválidos.")
  }
}
