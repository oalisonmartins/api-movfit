import { NotFoundError } from "src/http/errors/not-found.error"

export class WorkoutExerciseNotFoundError extends NotFoundError {
  readonly code = "WORKOUT_EXERCISE_NOT_FOUND"

  constructor() {
    super("Exercício não encontrado neste dia de treino.")
  }
}
