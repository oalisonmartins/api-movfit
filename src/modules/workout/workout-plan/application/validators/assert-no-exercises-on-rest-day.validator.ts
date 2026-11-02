import { InvalidExerciseInRestDayError } from "src/modules/workout/application/errors/invalid-exercise-in-rest-day.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

export const assertNoExercisesOnRestDay = (workoutDays: WorkoutDayInput[]): void => {
  const hasRestDayWithWorkload = workoutDays.some(
    workoutDay => workoutDay.isRest && (workoutDay.exercises.length > 0 || workoutDay.estimatedDurationInSeconds > 0),
  )

  if (hasRestDayWithWorkload) {
    throw new InvalidExerciseInRestDayError()
  }
}
