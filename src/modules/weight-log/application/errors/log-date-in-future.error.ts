import { BadRequestError } from "src/shared/errors/bad-request.error"

export class LogDateInFutureError extends BadRequestError {
  readonly code = "LOG_DATE_IN_FUTURE"

  constructor() {
    super("A data do registro não pode ser depois de hoje.")
  }
}
