import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"

export class WorkoutPlan {
  id: string
  userId: string
  name: string
  goal: Goal
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  workoutDays: WorkoutDay[]
}
