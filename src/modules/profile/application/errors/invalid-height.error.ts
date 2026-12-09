import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidHeightError extends BadRequestError {
  readonly code = "INVALID_HEIGHT"

  constructor() {
    super("A altura deve estar entre 50 e 280 cm.")
  }
}
