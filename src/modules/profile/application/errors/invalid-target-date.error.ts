import { BadRequestError } from "src/http/errors/bad-request.error"

export class InvalidTargetDateError extends BadRequestError {
  readonly code = "INVALID_TARGET_DATE"

  constructor() {
    super("A data da meta deve ser futura e até 2 anos a partir de hoje.")
  }
}
