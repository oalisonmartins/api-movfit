import { NotFoundError } from "src/http/errors/not-found.error"

export class DietNotFoundError extends NotFoundError {
  readonly code = "DIET_NOT_FOUND"

  constructor() {
    super("Dieta não encontrada.")
  }
}
