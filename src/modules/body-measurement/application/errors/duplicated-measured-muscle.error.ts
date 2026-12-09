import { BadRequestError } from "src/shared/errors/bad-request.error"

export class DuplicatedMeasuredMuscleError extends BadRequestError {
  readonly code = "DUPLICATED_MEASURED_MUSCLE"

  constructor() {
    super("Não é possível enviar mais de uma medida para o mesmo músculo.")
  }
}
