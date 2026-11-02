import { InternalServerError } from "src/http/errors/internal-server.error"

export class FailOnCreateWorkoutPlanError extends InternalServerError {
  readonly code = "FAIL_ON_CREATE_WORKOUT_PLAN"

  constructor() {
    super("Ocorreu um erro ao criar seu plano de treino, tente novamente.")
  }
}
