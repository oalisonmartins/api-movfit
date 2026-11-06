import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { WorkoutPlanHttpOutput } from "../presenters/workout-plan.presenter"

export class WorkoutPlanHttpDto implements WorkoutPlanHttpOutput {
  id: string
  name: string
  goal: Goal
  isActive: boolean
  createdAt: Date
}
