import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidPregnancyDueDateError extends BadRequestError {
  readonly code = "INVALID_PREGNANCY_DUE_DATE"

  constructor() {
    super("Informe a data prevista do parto, entre hoje e as próximas 42 semanas.")
  }
}
