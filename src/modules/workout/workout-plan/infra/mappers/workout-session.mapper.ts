import type { WorkoutSession as PrismaWorkoutSession } from "generated/prisma/client"
import { WorkoutSession } from "src/modules/workout/domain/entities/workout-session.entity"

export class WorkoutSessionMapper {
  static toDomain(rawWorkoutSession: PrismaWorkoutSession): WorkoutSession {
    return {
      id: rawWorkoutSession.id,
      userId: rawWorkoutSession.userId,
      workoutDayId: rawWorkoutSession.workoutDayId,
      startedAt: rawWorkoutSession.startedAt,
      completedAt: rawWorkoutSession.completedAt,
      totalRestedTimeInSeconds: rawWorkoutSession.totalRestedTimeInSeconds,
      createdAt: rawWorkoutSession.createdAt,
      updatedAt: rawWorkoutSession.updatedAt,
    }
  }
}
