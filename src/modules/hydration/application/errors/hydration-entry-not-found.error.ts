import { NotFoundError } from "src/shared/errors/not-found.error"

export class HydrationEntryNotFoundError extends NotFoundError {
  readonly code = "HYDRATION_ENTRY_NOT_FOUND"

  constructor() {
    super("Registro de consumo de água não encontrado.")
  }
}
