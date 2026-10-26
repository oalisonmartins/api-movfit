import type { CreateWorkoutDayInput } from "../../domain/repositories/types/create-workout-plan.type"
import { HttpOutput } from "../../http/presenters/workout-plan.presenter"

export interface CreateWorkoutPlanInput {
  name: string
  workoutDays: CreateWorkoutDayInput[]
}

export interface CreateWorkoutPlanOutput {
  workoutPlan: HttpOutput
}
