import { BadRequestError } from "src/shared/errors/bad-request.error"

export class SetTypesNotAllowedInBasicModeError extends BadRequestError {
  readonly code = "SET_TYPES_NOT_ALLOWED_IN_BASIC_MODE"

  constructor() {
    super("No modo básico os exercícios usam apenas séries padrão: informe `targetSets` em vez de `sets`.")
  }
}
