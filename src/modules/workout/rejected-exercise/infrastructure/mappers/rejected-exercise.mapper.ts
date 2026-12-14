import type { RejectedExercise as PrismaRejectedExercise } from "generated/prisma/client"
import { RejectedExercise } from "../../domain/entities/rejected-exercise.entity"

export class RejectedExerciseMapper {
  static toDomain(rawRejectedExercise: PrismaRejectedExercise): RejectedExercise {
    return {
      id: rawRejectedExercise.id,
      exerciseId: rawRejectedExercise.exerciseId,
      name: rawRejectedExercise.name,
      userId: rawRejectedExercise.userId,
      createdAt: rawRejectedExercise.createdAt,
    }
  }
}
