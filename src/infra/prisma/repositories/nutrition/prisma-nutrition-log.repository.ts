import { Injectable } from '@nestjs/common'
import { NutritionLog } from 'generated/prisma/client'
import { PrismaService } from 'src/infra/database/prisma.service'
import { TransactionContextService } from 'src/infra/database/providers/transaction-context.service'
import { BaseRepository } from 'src/infra/prisma/repositories/base.repository'
import { NutritionLogRepository } from 'src/modules/nutrition/log/repositories/log.repository'
import { NutritionMacros } from 'src/modules/nutrition/types/nutrition-macros.types'

@Injectable()
export class PrismaNutritionLogRepository extends BaseRepository implements NutritionLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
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
        ...macros,
      },
      update: { ...macros },
    })
  }

  async findOne(userId: string, date: Date): Promise<NutritionLog | null> {
    return await this.prisma.nutritionLog.findFirst({
      where: {
        userId,
        date,
      },
    })
  }
}
