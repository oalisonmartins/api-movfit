import type { WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import type { WorkoutDayInput, WorkoutExerciseInput } from "./workout-day-input.type"

export interface UpdateWorkoutExerciseInput extends WorkoutExerciseInput {
  id?: string
}

export interface UpdateWorkoutDayInput extends WorkoutDayInput {
  id: string
  exercises: UpdateWorkoutExerciseInput[]
}

export interface UpdateWorkoutPlanInput {
  workoutPlanId: string
  name: string
  mode?: WorkoutPlanMode
  workoutDays: UpdateWorkoutDayInput[]
}
