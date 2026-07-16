import { Injectable } from "@nestjs/common";
import { NutritionLog } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { NutritionMacros } from "src/modules/nutrition/application/types/nutrition-macros.types";
import { NutritionLogRepository } from "src/modules/nutrition/nutrition-log/domain/repositories/nutrition-log.repository";

@Injectable()
export class PrismaNutritionLogRepository extends BaseRepository implements NutritionLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async create(userId: string, date: Date, macros?: NutritionMacros): Promise<NutritionLog> {
    return await this.prisma.nutritionLog.upsert({
      where: {
        userId_date: {
          userId,
          date,
        },
      },
      create: {
        userId,
        date,
        caloriesInKcal: macros?.caloriesInKcal ?? 0,
        carbsInGrams: macros?.carbsInGrams ?? 0,
        fatsInGrams: macros?.fatsInGrams ?? 0,
        proteinsInGrams: macros?.proteinsInGrams ?? 0,
      },
      update: {
        ...macros,
      },
    });
  }

  async findOne(userId: string, date: Date): Promise<NutritionLog | null> {
    return await this.prisma.nutritionLog.findFirst({
      where: {
        userId,
        date,
      },
    });
  }
}
