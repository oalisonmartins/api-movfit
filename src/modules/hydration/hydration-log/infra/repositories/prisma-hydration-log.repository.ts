import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { HydrationLog } from "../../domain/entities/hydration-log.entity"
import { CreateHydrationLogInput } from "../../domain/repositories/types/create-hydration-log.type"
import { FindManyHydrationLogsInput } from "../../domain/repositories/types/find-many-hydration-logs.type"
import {
  FindOneByDateInput,
  FindOneByEntryInput,
  FindOneByIdInput,
  FindOneHydrationLogInput,
} from "../../domain/repositories/types/find-one-hydration-log.type"
import { UpdateHydrationLogGoalInput } from "../../domain/repositories/types/update-hydration-log-goal.type"

@Injectable()
export class PrismaHydrationLogRepository extends BaseRepository implements HydrationLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionService: TransactionContextService,
  ) {
    super(prisma, transactionService)
  }

  async create(input: CreateHydrationLogInput): Promise<HydrationLog> {
    // upsert vira INSERT ... ON CONFLICT: duas primeiras escritas do dia ao mesmo tempo devolvem o mesmo registro.
    return this.db.hydrationLog.upsert({
      where: { userId_date: { userId: input.userId, date: input.data.date } },
      create: {
        userId: input.userId,
        ...input.data,
      },
      update: {},
    })
  }

  async findOne(input: FindOneHydrationLogInput): Promise<HydrationLog | null> {
    return this.db.hydrationLog.findFirst({
      where: {
        userId: input.userId,
      },
    })
  }

  async findOneById(input: FindOneByIdInput): Promise<HydrationLog | null> {
    return this.db.hydrationLog.findFirst({
      where: {
        id: input.id,
        userId: input.userId,
      },
    })
  }

  async findOneByDate(input: FindOneByDateInput): Promise<HydrationLog | null> {
    return this.db.hydrationLog.findFirst({
      where: {
        userId: input.userId,
        date: input.date,
      },
    })
  }

  async findOneByEntry(input: FindOneByEntryInput): Promise<HydrationLog | null> {
    return this.db.hydrationLog.findFirst({
      where: {
        id: input.id,
        userId: input.userId,
        hydrationEntries: {
          some: {
            id: input.hydrationEntryId,
          },
        },
      },
    })
  }

  async findMany(input: FindManyHydrationLogsInput) {
    return this.db.hydrationLog.findMany({
      where: {
        userId: input.userId,
        date: {
          lte: input.date.to,
          gte: input.date.from,
        },
      },
      orderBy: {
        date: "desc",
      },
      include: {
        hydrationEntries: {
          orderBy: {
            consumedAt: "desc",
          },
        },
      },
    })
  }

  async updateDailyGoal({ id, userId, ...goal }: UpdateHydrationLogGoalInput): Promise<HydrationLog> {
    return this.db.hydrationLog.update({
      where: { id, userId },
      data: goal,
    })
  }
}
