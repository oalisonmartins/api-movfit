import { NotFoundError } from "src/shared/errors/not-found.error"

export class BodyMeasurementLogNotFoundError extends NotFoundError {
  readonly code = "BODY_MEASUREMENT_LOG_NOT_FOUND"

  constructor() {
    super("Nenhum registro de medidas corporais encontrado.")
  }
}
