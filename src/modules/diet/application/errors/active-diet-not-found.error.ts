import { NotFoundError } from "src/http/errors/not-found.error"

export class ActiveDietNotFoundError extends NotFoundError {
  readonly code = "ACTIVE_DIET_NOT_FOUND"

  constructor() {
    super("Nenhuma dieta ativa encontrada.")
  }
}
