import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidBirthDateError extends BadRequestError {
  readonly code = "INVALID_BIRTH_DATE"

  constructor() {
    super("A data de nascimento deve ser passada e indicar idade entre 10 e 120 anos.")
  }
}
