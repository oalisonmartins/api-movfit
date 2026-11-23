import { NotFoundError } from "src/http/errors/not-found.error"

export class HealthProfileNotFoundError extends NotFoundError {
  readonly code = "HEALTH_PROFILE_NOT_FOUND"

  constructor() {
    super("Nenhum dado de saúde informado.")
  }
}
