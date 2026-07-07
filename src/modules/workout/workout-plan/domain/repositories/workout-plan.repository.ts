import type { CreateWorkoutPlanInput } from "../../application/types/create-workout-plan.type";
import type { WorkoutPlan } from "../entities/workout-plan.entity";

export abstract class WorkoutPlanRepository {
  abstract create(userId: string, input: CreateWorkoutPlanInput): Promise<WorkoutPlan>;
  abstract findOne(userId: string, isActive?: boolean): Promise<WorkoutPlan | null>;
}
