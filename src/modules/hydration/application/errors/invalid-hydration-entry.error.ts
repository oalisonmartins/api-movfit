import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidHydrationEntryError extends BadRequestError {
  readonly code = "INVALID_HYDRATION_ENTRY"

  constructor(minAmountInMl: number, maxAmountInMl: number) {
    super(`Informe uma quantidade de ${minAmountInMl} a ${maxAmountInMl} ml e um horário que não esteja no futuro.`)
  }
}
