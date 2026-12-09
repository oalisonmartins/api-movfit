import { ConflictError } from "src/shared/errors/conflict.error"

export class DuplicatedMealNameError extends ConflictError {
  readonly code = "DUPLICATED_MEAL_NAME"

  constructor() {
    super("Já existe uma refeição com esse nome na dieta.")
  }
}
