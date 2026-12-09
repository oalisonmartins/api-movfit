import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import { WorkoutPlanHttpOutput } from "../presenters/workout-plan.presenter"

export class WorkoutPlanHttpDto implements WorkoutPlanHttpOutput {
  id!: string
  name!: string
  goal!: Goal
  mode!: WorkoutPlanMode
  isActive!: boolean
  createdAt!: Date
}
