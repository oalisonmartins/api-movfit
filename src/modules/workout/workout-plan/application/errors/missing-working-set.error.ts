import { BadRequestError } from "src/shared/errors/bad-request.error"

export class MissingWorkingSetError extends BadRequestError {
  readonly code = "MISSING_WORKING_SET"

  constructor() {
    super("Cada exercício precisa de ao menos uma série válida.")
  }
}
