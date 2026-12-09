import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWeightError extends BadRequestError {
  readonly code = "INVALID_WEIGHT"

  constructor() {
    super("O peso deve estar entre 20 e 500 kg.")
  }
}
