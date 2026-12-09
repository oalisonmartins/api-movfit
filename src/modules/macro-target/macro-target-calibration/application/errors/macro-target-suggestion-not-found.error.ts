import { NotFoundError } from "src/shared/errors/not-found.error"

export class MacroTargetSuggestionNotFoundError extends NotFoundError {
  readonly code = "MACRO_TARGET_SUGGESTION_NOT_FOUND"

  constructor() {
    super("Sugestão de meta não encontrada.")
  }
}
