import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InconsistentAvailableDaysPerWeekError extends BadRequestError {
  readonly code = "INCONSISTENT_AVAILABLE_DAYS_PER_WEEK"

  constructor() {
    super("Dias disponíveis por semana inconsistentes.")
  }
}
