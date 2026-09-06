import { NotFoundError } from "src/http/errors/not-found.error"

export class HydrationLogNotFoundError extends NotFoundError {
  readonly code = "HYDRATION_LOG_NOT_FOUND"

  constructor() {
    super("Registro de hidratação diária não encontrado.")
  }
}
