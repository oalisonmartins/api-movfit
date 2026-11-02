import type { WorkoutDayInput } from "../types/workout-day-input.type"

export const collectWorkoutSetTypeIds = (workoutDays: WorkoutDayInput[]): string[] => [
  ...new Set(
    workoutDays.flatMap(workoutDay =>
      workoutDay.exercises.flatMap(exercise => exercise.sets?.map(plannedSet => plannedSet.typeId) ?? []),
    ),
  ),
]
