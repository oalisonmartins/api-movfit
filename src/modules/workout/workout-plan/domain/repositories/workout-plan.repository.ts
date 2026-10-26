import type { WorkoutPlan } from "../entities/workout-plan.entity"
import type { CreateWorkoutPlanRepositoryInput } from "./types/create-workout-plan.type"

export abstract class WorkoutPlanRepository {
  abstract create(input: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan>
  abstract deactivateActive(userId: string): Promise<void>
  abstract findActiveWithDays(userId: string): Promise<WorkoutPlan | null>
}
