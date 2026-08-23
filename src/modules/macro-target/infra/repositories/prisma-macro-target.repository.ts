import { Injectable } from "@nestjs/common"
import type { MacroTarget } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository"
import type { CreateMacroTargetInput } from "../../domain/types/create-macro-target.type"

@Injectable()
export class PrismaMacroTargetRepository extends BaseRepository implements MacroTargetRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<MacroTarget | null> {
    return this.db.macroTarget.findFirst({
      where: { userId },
    })
  }

  async create(userId: string, input: CreateMacroTargetInput): Promise<MacroTarget> {
    return this.db.macroTarget.create({
      data: {
        userId,
        proteinsInGrams: input.proteinsInGrams,
        carbohydratesInGrams: input.carbohydratesInGrams,
        fatsInGrams: input.fatsInGrams,
        calories: input.calories,
        addedSugarsInGrams: input.addedSugarsInGrams,
        fibersInGrams: input.fibersInGrams,
        totalSugarsInGrams: input.totalSugarsInGrams,
      },
    })
  }
}
