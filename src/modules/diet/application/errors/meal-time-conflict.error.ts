import { ConflictError } from "src/http/errors/conflict.error"

export class MealTimeConflictError extends ConflictError {
  readonly code = "MEAL_TIME_CONFLICT"

  constructor() {
    super("Conflito entre o horário das refeições.")
  }
}
