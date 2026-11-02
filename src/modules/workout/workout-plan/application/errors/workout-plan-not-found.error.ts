import { NotFoundError } from "src/http/errors/not-found.error"

export class WorkoutPlanNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_PLAN_NOT_FOUND"

  constructor() {
    super("Plano de treino não encontrado")
  }
}
