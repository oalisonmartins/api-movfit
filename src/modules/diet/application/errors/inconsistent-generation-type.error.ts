import { BadRequestError } from "src/http/errors/bad-request.error"

export class InconsistentGenerationTypeError extends BadRequestError {
  readonly code = "INCONSISTENT_GENERATION_TYPE"

  constructor() {
    super("Tipo de generação de dieta incoerente.")
  }
}
