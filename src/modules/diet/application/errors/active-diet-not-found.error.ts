import { NotFoundError } from "src/shared/errors/not-found.error"

export class ActiveDietNotFoundError extends NotFoundError {
  readonly code = "ACTIVE_DIET_NOT_FOUND"

  constructor() {
    super("Nenhuma dieta ativa encontrada.")
  }
}
