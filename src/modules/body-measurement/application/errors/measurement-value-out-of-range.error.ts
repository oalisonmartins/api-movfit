import { BadRequestError } from "src/shared/errors/bad-request.error"

export class MeasurementValueOutOfRangeError extends BadRequestError {
  readonly code = "MEASUREMENT_VALUE_OUT_OF_RANGE"

  constructor() {
    super("O valor da medida deve estar entre 1 e 300 cm (aproximadamente 0,4 e 118 in).")
  }
}
