import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { EvolutionDataRepository } from "../../domain/repositories/evolution-data.repository"
import type { EvolutionData, FindEvolutionDataInput } from "../../domain/repositories/types/evolution-data.type"

@Injectable()
export class PrismaEvolutionDataRepository extends BaseRepository implements EvolutionDataRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findEvolutionData({ userId, from, to }: FindEvolutionDataInput): Promise<EvolutionData> {
    const [weightLogs, nutritionLogs] = await Promise.all([
      this.db.weightLog.findMany({
        where: { userId, date: { gte: from, lte: to } },
        select: { date: true, weightInKg: true },
        orderBy: { date: "asc" },
      }),
      this.db.nutritionLog.findMany({
        where: { userId, date: { gte: from, lte: to } },
        select: { date: true, totalCalories: true },
        orderBy: { date: "asc" },
      }),
    ])

    return {
      weightLogs,
      dailyIntakes: nutritionLogs.map(log => ({ date: log.date, calories: log.totalCalories })),
    }
  }
}
