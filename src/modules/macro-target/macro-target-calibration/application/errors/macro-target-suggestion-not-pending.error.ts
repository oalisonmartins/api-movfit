import { ConflictError } from "src/shared/errors/conflict.error"

export class MacroTargetSuggestionNotPendingError extends ConflictError {
  readonly code = "MACRO_TARGET_SUGGESTION_NOT_PENDING"

  constructor() {
    super("Essa sugestão de meta já foi respondida ou expirou.")
  }
}
