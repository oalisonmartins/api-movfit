import { BadRequestError } from "src/http/errors/bad-request.error"

export class EmptyWorkoutSessionError extends BadRequestError {
  readonly code = "EMPTY_WORKOUT_SESSION"

  constructor() {
    super("A sessão de treino precisa ter pelo menos uma série.")
  }
}
