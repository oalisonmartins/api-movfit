import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { WorkoutSession } from "src/modules/workout/domain/entities/workout-session.entity"
import { FindCompletedWorkoutSessionsByPeriodInput } from "../../domain/repositories/types/find-completed-workout-sessions-by-period.type"
import { WorkoutSessionRepository } from "../../domain/repositories/workout-session.repository"
import { WorkoutSessionMapper } from "../mappers/workout-session.mapper"

@Injectable()
export class PrismaWorkoutSessionRepository extends BaseRepository implements WorkoutSessionRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findManyCompletedByPeriod({
    userId,
    workoutPlanId,
    from,
    to,
  }: FindCompletedWorkoutSessionsByPeriodInput): Promise<WorkoutSession[]> {
    const workoutSessions = await this.db.workoutSession.findMany({
      where: {
        userId,
        workoutDay: {
          workoutPlanId,
        },
        completedAt: {
          gte: from,
          lt: to,
        },
      },
      orderBy: {
        completedAt: "asc",
      },
    })

    return workoutSessions.map(WorkoutSessionMapper.toDomain)
  }
}
