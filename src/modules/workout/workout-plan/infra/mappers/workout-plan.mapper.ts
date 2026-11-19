import { WorkoutPlan as PrismaWorkoutPlan } from "generated/prisma/client"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"

export type RawPrismaWorkoutPlan = PrismaWorkoutPlan

export class WorkoutPlanMapper {
  static toDomain(rawWorkoutPlan: RawPrismaWorkoutPlan): WorkoutPlan {
    return {
      id: rawWorkoutPlan.id,
      name: rawWorkoutPlan.name,
      isActive: rawWorkoutPlan.isActive,
      goal: rawWorkoutPlan.goal,
      mode: rawWorkoutPlan.mode,
      userId: rawWorkoutPlan.userId,
      createdAt: rawWorkoutPlan.createdAt,
      updatedAt: rawWorkoutPlan.updatedAt,
    }
  }
}
