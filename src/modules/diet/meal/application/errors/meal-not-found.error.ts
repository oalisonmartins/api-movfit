import { NotFoundError } from "src/shared/errors/not-found.error"

export class MealNotFoundError extends NotFoundError {
  readonly code = "MEAL_NOT_FOUND"

  constructor() {
    super("Refeição não encontrada.")
  }
}
