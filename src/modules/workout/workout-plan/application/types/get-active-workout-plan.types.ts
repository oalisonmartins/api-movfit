import { HttpOutput } from "../../http/presenters/workout-plan.presenter"

export interface GetActiveWorkoutPlanOutput {
  workoutPlan: HttpOutput | null
}
