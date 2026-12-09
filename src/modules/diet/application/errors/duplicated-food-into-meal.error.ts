import { ConflictError } from "src/shared/errors/conflict.error"

export class DuplicatedFoodIntoMealError extends ConflictError {
  readonly code = "DUPLICATED_FOOD_INTO_MEAL"

  constructor() {
    super("Alimento duplicado dentro da refeição.")
  }
}
