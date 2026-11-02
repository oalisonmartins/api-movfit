import { InternalServerError } from "src/http/errors/internal-server.error"

export class FailOnUpdateWorkoutPlanError extends InternalServerError {
  readonly code = "FAIL_ON_UPDATE_WORKOUT_PLAN"

  constructor() {
    super("Ocorreu um erro ao atualizar seu plano de treino, tente novamente.")
  }
}
