import { ConflictError } from "src/shared/errors/conflict.error"

export class ArchivedRecipeError extends ConflictError {
  readonly code = "ARCHIVED_RECIPE"

  constructor() {
    super("Receitas arquivadas não podem ser vinculadas a novas refeições.")
  }
}
