import { NotFoundError } from "src/shared/errors/not-found.error"

export class MealRecipeNotFoundError extends NotFoundError {
  readonly code = "MEAL_RECIPE_NOT_FOUND"

  constructor() {
    super("Receita não encontrada na refeição.")
  }
}
