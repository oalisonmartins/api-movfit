import { NotFoundError } from "src/shared/errors/not-found.error"

export class WorkoutDayNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_DAY_NOT_FOUND"

  constructor() {
    super("Dia de treino não encontrado neste plano.")
  }
}
