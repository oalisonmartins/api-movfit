import { Injectable } from "@nestjs/common"
import type { MacroTarget } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import { FindOneMacroTargetInput } from "../../domain/repositories/types/find-one-macro-target.type"
import { UpsertMacroTargetInput } from "../../domain/repositories/types/upsert-macro-target.type"

@Injectable()
export class PrismaMacroTargetRepository extends BaseRepository implements MacroTargetRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne({ userId }: FindOneMacroTargetInput): Promise<MacroTarget | null> {
    return this.db.macroTarget.findFirst({
      where: { userId },
    })
  }

  async upsert({ userId, ...macros }: UpsertMacroTargetInput): Promise<MacroTarget> {
    const data = {
      calories: macros.calories,
      proteinsInGrams: macros.proteinsInGrams,
      carbohydratesInGrams: macros.carbohydratesInGrams,
      fatsInGrams: macros.fatsInGrams,
      fibersInGrams: macros.fibersInGrams,
      addedSugarsInGrams: macros.addedSugarsInGrams,
      totalSugarsInGrams: macros.totalSugarsInGrams,
      trainingDayCalorieDelta: macros.trainingDayCalorieDelta,
      restDayCalorieDelta: macros.restDayCalorieDelta,
    }

    // `userId` é único: o Postgres resolve concorrência com `ON CONFLICT DO UPDATE`.
    return this.db.macroTarget.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    })
  }
}
