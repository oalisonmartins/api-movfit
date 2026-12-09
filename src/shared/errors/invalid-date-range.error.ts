import { BadRequestError } from "src/http/errors/bad-request.error"

export class InvalidDateRangeError extends BadRequestError {
  readonly code = "INVALID_DATE_RANGE"

  constructor(maxRangeInDays: number) {
    super(`Informe um período válido de até ${maxRangeInDays} dias, com início anterior ou igual ao fim.`)
  }
}
