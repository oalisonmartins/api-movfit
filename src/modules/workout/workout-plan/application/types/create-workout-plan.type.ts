import { HttpOutput } from "../../http/presenters/workout-plan.presenter"
import type { WorkoutDayInput } from "./workout-day-input.type"

export interface CreateWorkoutPlanInput {
  name: string
  workoutDays: WorkoutDayInput[]
}

export interface CreateWorkoutPlanOutput {
  workoutPlan: HttpOutput
}
