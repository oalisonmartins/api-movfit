import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidHydrationRangeError extends BadRequestError {
  readonly code = "INVALID_HYDRATION_RANGE"

  constructor(maxRangeInDays: number, maxDaysAhead: number) {
    super(
      `Informe um período válido de até ${maxRangeInDays} dias, terminando em até ${maxDaysAhead} dias a partir de hoje.`,
    )
  }
}
