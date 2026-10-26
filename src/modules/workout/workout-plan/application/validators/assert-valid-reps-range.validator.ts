import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"
import { InvalidExerciseRepsRangeError } from "../errors/invalid-exercise-reps-range.error"

export const assertValidRepsRange = (workoutDays: CreateWorkoutDayInput[]): void => {
  const hasInvalidRepsRange = workoutDays.some(workoutDay =>
    workoutDay.exercises.some(exercise => exercise.minReps > exercise.maxReps),
  )

  if (hasInvalidRepsRange) {
    throw new InvalidExerciseRepsRangeError()
  }
}
