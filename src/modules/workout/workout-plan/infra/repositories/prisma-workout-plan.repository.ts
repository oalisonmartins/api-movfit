import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { CreateWorkoutPlanInput } from "../../application/types/create-workout-plan.type"
import { WorkoutPlan, WorkoutPlanWithDays } from "../../domain/entities/workout-plan.entity"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"

@Injectable()
export class PrismaWorkoutPlanRepository extends BaseRepository implements WorkoutPlanRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(userId: string, input: CreateWorkoutPlanInput): Promise<WorkoutPlan> {
    return await this.db.workoutPlan.create({
      data: {
        userId,
        name: input.name,
        goal: input.goal,
        workoutDays: {
          createMany: {
            data: input.workoutDays,
          },
        },
      },
    })
  }

  async findOne(userId: string, isActive?: boolean): Promise<WorkoutPlan | null> {
    return await this.db.workoutPlan.findFirst({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
    })
  }

  async findActiveWithDays(userId: string): Promise<WorkoutPlanWithDays | null> {
    return await this.db.workoutPlan.findFirst({
      where: { userId, isActive: true },
      include: {
        workoutDays: {
          include: { exercises: { orderBy: { order: "asc" } } },
        },
      },
    })
  }
}
