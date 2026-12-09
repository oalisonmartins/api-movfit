import { BadRequestError } from "src/shared/errors/bad-request.error"

export class CurrentPasswordRequiredError extends BadRequestError {
  readonly code = "CURRENT_PASSWORD_REQUIRED"

  constructor() {
    super("Informe a senha atual.")
  }
}
