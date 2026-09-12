import { ConflictError } from "src/http/errors/conflict.error"

export class BodyMeasurementLogAlreadyExistsError extends ConflictError {
  readonly code = "BODY_MEASUREMENT_LOG_ALREADY_EXISTS"

  constructor() {
    super("Você já registrou suas medidas corporais nesta data.")
  }
}
