import { BadRequestError } from "src/shared/errors/bad-request.error"

export class IncorrectCurrentPasswordError extends BadRequestError {
  readonly code = "INCORRECT_CURRENT_PASSWORD"

  constructor() {
    super("A senha atual digitada está incorreta.")
  }
}
