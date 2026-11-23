import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { DailyStepCountRepository } from "../../domain/repositories/daily-step-count.repository"
import type { UpsertDailyStepCountsInput } from "../../domain/repositories/types/upsert-daily-step-counts.type"

@Injectable()
export class PrismaDailyStepCountRepository extends BaseRepository implements DailyStepCountRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async upsertMany({ userId, days }: UpsertDailyStepCountsInput): Promise<void> {
    await this.db.$transaction(
      days.map(day =>
        this.db.dailyStepCount.upsert({
          where: { userId_date: { userId, date: day.date } },
          create: { userId, date: day.date, steps: day.steps, source: day.source },
          update: { steps: day.steps, source: day.source },
        }),
      ),
    )
  }

  async deleteAllByUserId(userId: string): Promise<void> {
    await this.db.dailyStepCount.deleteMany({ where: { userId } })
  }
}
