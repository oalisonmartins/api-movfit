import { Injectable } from "@nestjs/common"
import { Diet } from "generated/prisma/client"
import { DietUpdateInput, DietWhereInput } from "generated/prisma/models"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { CreateDietRepositoryInput } from "src/modules/diet/application/types/create-diet.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"

@Injectable()
export class PrismaDietRepository extends BaseRepository implements DietRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateDietRepositoryInput): Promise<Diet> {
    return this.db.diet.create({
      data: {
        macroTargetId: input.macroTargetId,
        userId: input.userId,
        totalCalories: input.totalCalories,
        totalProteinsInGrams: input.totalProteinsInGrams,
        totalCarbohydratesInGrams: input.totalCarbsInGrams,
        totalFatsInGrams: input.totalFatsInGrams,
        totalFibersInGrams: input.totalFibersInGrams,
        totalAddedSugarsInGrams: input.totalAddedSugarsInGrams,
        totalSugarsInGrams: input.totalSugarsInGrams,
        goal: input.goal,
        isActive: true,
      },
    })
  }

  async findOne(where: DietWhereInput): Promise<Diet | null> {
    return this.db.diet.findFirst({
      where,
    })
  }

  async findMany(userId: string, isActive?: boolean): Promise<Diet[]> {
    return this.db.diet.findMany({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: [{ createdAt: "desc" }],
    })
  }

  async delete(dietId: string, userId: string): Promise<Diet> {
    return this.db.diet.delete({
      where: { id: dietId, userId },
    })
  }

  async update(dietId: string, input: DietUpdateInput): Promise<Diet> {
    return this.db.diet.update({
      where: { id: dietId },
      data: input,
    })
  }
}
