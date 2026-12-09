import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidStepCountDaysError extends BadRequestError {
  readonly code = "INVALID_STEP_COUNT_DAYS"

  constructor() {
    super("Envie dias sem repetição, dos últimos 60 dias até hoje.")
  }
}
