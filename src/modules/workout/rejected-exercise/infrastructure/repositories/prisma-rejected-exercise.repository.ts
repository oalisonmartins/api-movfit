import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { RejectedExercise } from "../../domain/entities/rejected-exercise.entity"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import type {
  DeleteRejectedExerciseRepositoryInput,
  UpsertRejectedExerciseRepositoryInput,
} from "../../domain/repositories/types/rejected-exercise-repository.type"
import { RejectedExerciseMapper } from "../mappers/rejected-exercise.mapper"

@Injectable()
export class PrismaRejectedExerciseRepository extends BaseRepository implements RejectedExerciseRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findAll(userId: string): Promise<RejectedExercise[]> {
    const rejectedExercises = await this.db.rejectedExercise.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    })

    return rejectedExercises.map(RejectedExerciseMapper.toDomain)
  }

  async upsert({ userId, exerciseId, name }: UpsertRejectedExerciseRepositoryInput): Promise<RejectedExercise> {
    const rejectedExercise = await this.db.rejectedExercise.upsert({
      where: {
        userId_exerciseId: { userId, exerciseId },
      },
      create: { userId, exerciseId, name },
      update: { name },
    })

    return RejectedExerciseMapper.toDomain(rejectedExercise)
  }

  async delete({ userId, exerciseId }: DeleteRejectedExerciseRepositoryInput): Promise<void> {
    await this.db.rejectedExercise.deleteMany({
      where: { userId, exerciseId },
    })
  }
}
