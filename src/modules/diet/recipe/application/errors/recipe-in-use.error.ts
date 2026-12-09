import { ConflictError } from "src/shared/errors/conflict.error"

export class RecipeInUseError extends ConflictError {
  readonly code = "RECIPE_IN_USE"

  constructor() {
    super("A receita está vinculada a uma ou mais refeições. Arquive-a em vez de excluí-la.")
  }
}
