import type { WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import { SetTypesNotAllowedInBasicModeError } from "../errors/set-types-not-allowed-in-basic-mode.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"

interface AssertExercisesMatchWorkoutPlanModeInput {
  mode: WorkoutPlanMode
  workoutDays: WorkoutDayInput[]
}

export const assertExercisesMatchWorkoutPlanMode = ({
  mode,
  workoutDays,
}: AssertExercisesMatchWorkoutPlanModeInput): void => {
  if (mode !== "BASIC") {
    return
  }

  const hasTypedSets = workoutDays.some(workoutDay =>
    workoutDay.exercises.some(exercise => exercise.sets !== undefined),
  )

  if (hasTypedSets) {
    throw new SetTypesNotAllowedInBasicModeError()
  }
}
