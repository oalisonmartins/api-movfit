import { BadRequestError } from "src/shared/errors/bad-request.error"

export class InvalidWorkoutSessionExerciseError extends BadRequestError {
  readonly code = "INVALID_WORKOUT_SESSION_EXERCISE"

  constructor() {
    super("A sessão tem exercícios que não pertencem a este dia de treino ou que se repetem.")
  }
}
