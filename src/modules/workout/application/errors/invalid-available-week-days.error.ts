import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidAvailableWeekDaysError extends BadRequestError {
  readonly code = "INVALID_AVAILABLE_WEEK_DAYS"

  constructor() {
    super("Os dias de treino devem ter de 1 a 7 dias da semana, sem repetição.")
  }
}
