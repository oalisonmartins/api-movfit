import type { Pagination } from "src/shared/types/page.type"
import type { WorkoutPlan } from "../entities/workout-plan.entity"
import type { CreateWorkoutPlanRepositoryInput } from "./types/create-workout-plan.type"
import type { UpdateWorkoutPlanRepositoryInput } from "./types/update-workout-plan.type"

export abstract class WorkoutPlanRepository {
  abstract create(input: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan>
  abstract update(input: UpdateWorkoutPlanRepositoryInput): Promise<WorkoutPlan>
  abstract activate(userId: string, workoutPlanId: string): Promise<void>

  abstract findExerciseIdsWithPerformedSets(workoutExerciseIds: string[]): Promise<string[]>

  abstract findOneById(userId: string, workoutPlanId: string): Promise<WorkoutPlan | null>
  abstract findMany(userId: string, isActive?: boolean, page?: Pagination): Promise<WorkoutPlan[]>
}
