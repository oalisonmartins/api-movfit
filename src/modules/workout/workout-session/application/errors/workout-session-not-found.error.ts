import { NotFoundError } from "src/shared/errors/not-found.error"

export class WorkoutSessionNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_SESSION_NOT_FOUND"

  constructor() {
    super("Sessão de treino não encontrada.")
  }
}
