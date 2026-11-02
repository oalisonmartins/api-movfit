import type { WorkoutPlan } from "../entities/workout-plan.entity"
import type { CreateWorkoutPlanRepositoryInput } from "./types/create-workout-plan.type"
import type { UpdateWorkoutPlanRepositoryInput } from "./types/update-workout-plan.type"

export abstract class WorkoutPlanRepository {
  abstract create(input: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan | null>
  abstract update(input: UpdateWorkoutPlanRepositoryInput): Promise<WorkoutPlan | null>

  abstract deactivateActive(userId: string): Promise<void>
  abstract findActiveWithDays(userId: string): Promise<WorkoutPlan | null>
  abstract findOneById(workoutPlanId: string, userId: string): Promise<WorkoutPlan | null>
  abstract findExerciseIdsWithPerformedSets(workoutExerciseIds: string[]): Promise<string[]>
}
