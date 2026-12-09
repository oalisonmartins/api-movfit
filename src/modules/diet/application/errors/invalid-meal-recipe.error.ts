import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidMealRecipeError extends BadRequestError {
  readonly code = "INVALID_MEAL_RECIPE"

  constructor() {
    super("Envie o identificador de uma receita existente ou os dados de uma nova receita, nunca os dois.")
  }
}
