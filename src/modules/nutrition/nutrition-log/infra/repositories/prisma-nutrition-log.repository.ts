import { Injectable } from "@nestjs/common"
import { NutritionLog } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { retryOnUniqueViolation } from "src/infra/database/retry-on-unique-violation"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { NutritionMacros } from "src/modules/nutrition/application/types/nutrition-macros.type"
import { NutritionLogRepository } from "src/modules/nutrition/nutrition-log/domain/repositories/nutrition-log.repository"

@Injectable()
export class PrismaNutritionLogRepository extends BaseRepository implements NutritionLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(userId: string, date: Date, macros?: NutritionMacros): Promise<NutritionLog> {
    return retryOnUniqueViolation(() =>
      this.db.nutritionLog.upsert({
        where: {
          userId_date: {
            userId,
            date,
          },
        },
        create: {
          userId,
          date,
          totalCalories: macros?.calories,
          totalCarbohydratesInGrams: macros?.carbohydratesInGrams,
          totalFatsInGrams: macros?.fatsInGrams,
          totalProteinsInGrams: macros?.proteinsInGrams,
          totalAddedSugarsInGrams: macros?.addedSugarsInGrams,
          totalFibersInGrams: macros?.fibersInGrams,
          totalSugarsInGrams: macros?.totalSugarsInGrams,
        },
        update: {
          totalCalories: macros?.calories,
          totalCarbohydratesInGrams: macros?.carbohydratesInGrams,
          totalFatsInGrams: macros?.fatsInGrams,
          totalProteinsInGrams: macros?.proteinsInGrams,
          totalAddedSugarsInGrams: macros?.addedSugarsInGrams,
          totalFibersInGrams: macros?.fibersInGrams,
          totalSugarsInGrams: macros?.totalSugarsInGrams,
        },
      }),
    )
  }

  async findOne(userId: string, date: Date): Promise<NutritionLog | null> {
    return this.db.nutritionLog.findFirst({
      where: {
        userId,
        date,
      },
    })
  }
}
