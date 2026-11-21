import { EmptyWorkoutSessionError } from "../errors/empty-workout-session.error"
import { InvalidWorkoutSessionExerciseError } from "../errors/invalid-workout-session-exercise.error"
import type { CompleteWorkoutSessionExerciseInput } from "../types/complete-workout-session.type"

interface AssertValidWorkoutSessionExercisesInput {
  exercises: CompleteWorkoutSessionExerciseInput[]
  workoutExerciseIds: string[]
}

export const assertValidWorkoutSessionExercises = ({
  exercises,
  workoutExerciseIds,
}: AssertValidWorkoutSessionExercisesInput): void => {
  const hasAnySet = exercises.some(exercise => exercise.sets.length > 0)

  if (!hasAnySet) {
    throw new EmptyWorkoutSessionError()
  }

  const availableExerciseIds = new Set(workoutExerciseIds)
  const sentExerciseIds = exercises.map(exercise => exercise.workoutExerciseId)
  const hasRepeatedExercise = new Set(sentExerciseIds).size !== sentExerciseIds.length
  const hasForeignExercise = sentExerciseIds.some(exerciseId => !availableExerciseIds.has(exerciseId))

  if (hasRepeatedExercise || hasForeignExercise) {
    throw new InvalidWorkoutSessionExerciseError()
  }
}
