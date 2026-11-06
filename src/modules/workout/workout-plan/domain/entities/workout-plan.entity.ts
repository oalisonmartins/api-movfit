import type { Goal } from "src/modules/profile/domain/enums/goal.enum"

export class WorkoutPlan {
  id: string
  userId: string
  name: string
  goal: Goal
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
