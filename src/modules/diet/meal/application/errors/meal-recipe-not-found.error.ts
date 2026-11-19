import { NotFoundError } from "src/http/errors/not-found.error"

export class MealRecipeNotFoundError extends NotFoundError {
  readonly code = "MEAL_RECIPE_NOT_FOUND"

  constructor() {
    super("Receita não encontrada na refeição.")
  }
}
