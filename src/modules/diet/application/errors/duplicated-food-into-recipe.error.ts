import { ConflictError } from "src/shared/errors/conflict.error"

export class DuplicatedFoodIntoRecipeError extends ConflictError {
  readonly code = "DUPLICATED_FOOD_INTO_RECIPE"

  constructor() {
    super("Alimento duplicado dentro da receita.")
  }
}
