import { BadRequestError } from "src/shared/errors/bad-request.error"

export class DuplicatedWorkoutWeekDayError extends BadRequestError {
  readonly code = "DUPLICATED_WORKOUT_WEEK_DAY"

  constructor() {
    super("Cada dia da semana pode aparecer apenas uma vez no plano de treino")
  }
}
