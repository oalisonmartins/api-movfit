import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import { FindWorkoutDaysByWorkoutPlanIdInput } from "../../domain/repositories/types/find-workout-days-by-workout-plan-id.type"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WORKOUT_DAY_INCLUDE } from "../mappers/constants"
import { WorkoutDayMapper } from "../mappers/workout-day.mapper"

@Injectable()
export class PrismaWorkoutDayRepository extends BaseRepository implements WorkoutDayRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findManyByWorkoutPlanId({ userId, workoutPlanId }: FindWorkoutDaysByWorkoutPlanIdInput): Promise<WorkoutDay[]> {
    const workoutDays = await this.db.workoutDay.findMany({
      where: {
        workoutPlanId,
        workoutPlan: {
          userId,
        },
      },
      orderBy: [{ weekDay: "asc" }, { id: "asc" }],
      include: WORKOUT_DAY_INCLUDE,
    })

    return workoutDays.map(WorkoutDayMapper.toDomain)
  }
}
