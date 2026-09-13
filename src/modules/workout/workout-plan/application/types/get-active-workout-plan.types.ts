import type { CreateWorkoutPlanOutput } from "./create-workout-plan.type"

export interface GetActiveWorkoutPlanOutput {
  workoutPlan: CreateWorkoutPlanOutput["workoutPlan"] | null
}
