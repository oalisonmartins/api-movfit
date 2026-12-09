import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWorkoutDaysQuantityError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_DAYS_QUANTITY"

  constructor() {
    super("Quantidade de dias de treino inválida.")
  }
}
