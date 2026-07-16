import { Injectable } from "@nestjs/common";
import { MacroTarget } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";

import { MacroTargetRepository } from "../../domain/repositories/macro-target.repository";
import { CreateMacroTargetInput } from "../../domain/types/create-macro-target.type";

@Injectable()
export class PrismaMacroTargetRepository extends BaseRepository implements MacroTargetRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(userId: string): Promise<MacroTarget | null> {
    return this.db.macroTarget.findFirst({
      where: { userId },
    });
  }

  async create(userId: string, input: CreateMacroTargetInput): Promise<MacroTarget> {
    return this.db.macroTarget.create({
      data: {
        userId,
        proteinsInGrams: input.proteinsInGrams,
        carbsInGrams: input.carbsInGrams,
        fatsInGrams: input.fatsInGrams,
        caloriesInKcal: input.caloriesInKcal,
      },
    });
  }
}
