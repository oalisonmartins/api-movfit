import { NotFoundError } from "src/shared/errors/not-found.error"

export class WorkoutPlanNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_PLAN_NOT_FOUND"

  constructor() {
    super("Plano de treino não encontrado")
  }
}
