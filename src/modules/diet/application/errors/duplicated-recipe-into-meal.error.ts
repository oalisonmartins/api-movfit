import { ConflictError } from "src/shared/errors/conflict.error"

export class DuplicatedRecipeIntoMealError extends ConflictError {
  readonly code = "DUPLICATED_RECIPE_INTO_MEAL"

  constructor() {
    super("Receita duplicada dentro da refeição.")
  }
}
