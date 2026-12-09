import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { WorkoutPlanMode } from "../enums/workout-plan-mode.enum"

export class WorkoutPlan {
  id!: string
  userId!: string
  name!: string
  goal!: Goal
  mode!: WorkoutPlanMode
  isActive!: boolean
  createdAt!: Date
  updatedAt!: Date
}
