import { NotFoundError } from "src/shared/errors/not-found.error"

export class DietMealNotFoundError extends NotFoundError {
  readonly code = "DIET_MEAL_NOT_FOUND"

  constructor() {
    super("Refeição não encontrada.")
  }
}
