import { BadRequestError } from "src/http/errors/bad-request.error"

export class CurrentPasswordRequiredError extends BadRequestError {
  readonly code = "CURRENT_PASSWORD_REQUIRED"

  constructor() {
    super("Informe a senha atual.")
  }
}
