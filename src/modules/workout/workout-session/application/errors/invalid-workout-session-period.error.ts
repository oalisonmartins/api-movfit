import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWorkoutSessionPeriodError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_SESSION_PERIOD"

  constructor() {
    super("O fim da sessão de treino precisa ser depois do início, não estar no futuro e durar no máximo 24 horas.")
  }
}
