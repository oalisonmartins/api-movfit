import type { WorkoutSetType as PrismaWorkoutSetType } from "generated/prisma/client"
import { WorkoutSetType } from "../../domain/entities/workout-set-type.entity"

export class WorkoutSetTypeMapper {
  static toDomain(rawWorkoutSetType: PrismaWorkoutSetType): WorkoutSetType {
    return {
      id: rawWorkoutSetType.id,
      key: rawWorkoutSetType.key,
      name: rawWorkoutSetType.name,
      isWorkingSet: rawWorkoutSetType.isWorkingSet,
      userId: rawWorkoutSetType.userId,
      archivedAt: rawWorkoutSetType.archivedAt,
      createdAt: rawWorkoutSetType.createdAt,
      updatedAt: rawWorkoutSetType.updatedAt,
    }
  }
}
