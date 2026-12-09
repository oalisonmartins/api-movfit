import { BadRequestError } from "src/shared/errors/bad-request.error"

export class WorkoutPlanModeChangeRequiresAllDaysError extends BadRequestError {
  readonly code = "WORKOUT_PLAN_MODE_CHANGE_REQUIRES_ALL_DAYS"

  constructor() {
    super("Para trocar o modo do plano, envie todos os dias com as novas séries de cada exercício.")
  }
}
