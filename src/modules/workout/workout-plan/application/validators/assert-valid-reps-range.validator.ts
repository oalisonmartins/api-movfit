import { InvalidExerciseRepsRangeError } from "../errors/invalid-exercise-reps-range.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

export const assertValidRepsRange = (workoutDays: WorkoutDayInput[]): void => {
  const hasInvalidRepsRange = workoutDays.some(workoutDay =>
    workoutDay.exercises.some(exercise => exercise.minReps > exercise.maxReps),
  )

  if (hasInvalidRepsRange) {
    throw new InvalidExerciseRepsRangeError()
  }
}
