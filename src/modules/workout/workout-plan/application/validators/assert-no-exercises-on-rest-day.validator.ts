import { InvalidExerciseInRestDayError } from "src/modules/workout/application/errors/invalid-exercise-in-rest-day.error"
import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"

export const assertNoExercisesOnRestDay = (workoutDays: CreateWorkoutDayInput[]): void => {
  const hasRestDayWithWorkload = workoutDays.some(
    workoutDay => workoutDay.isRest && (workoutDay.exercises.length > 0 || workoutDay.estimatedDurationInSeconds > 0),
  )

  if (hasRestDayWithWorkload) {
    throw new InvalidExerciseInRestDayError()
  }
}
