import type { WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import type { WorkoutDayInput } from "./workout-day-input.type"

export interface CreateWorkoutPlanInput {
  name: string
  mode?: WorkoutPlanMode
  workoutDays: WorkoutDayInput[]
}
