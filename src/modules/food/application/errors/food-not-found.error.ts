import { NotFoundError } from "src/shared/errors/not-found.error"

export class FoodNotFoundError extends NotFoundError {
  readonly code = "FOOD_NOT_FOUND"

  constructor() {
    super("Alimento não encontrado.")
  }
}
