import { Injectable } from "@nestjs/common"
import { NutritionEntry } from "generated/prisma/client"
import { NutritionEntryWhereInput } from "generated/prisma/models"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { CreateNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/create-nutrition-entry.type"
import { NutritionEntryWithFood } from "src/modules/nutrition/nutrition-entry/application/types/entry-with-food.types"
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository"

@Injectable()
export class PrismaNutritionEntryRepository extends BaseRepository implements NutritionEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(userId: string, input: CreateNutritionEntryInput): Promise<NutritionEntryWithFood> {
    return await this.db.$transaction(async tx => {
      const newEntry = await tx.nutritionEntry.create({
        data: {
          userId,
          consumedAt: input.consumedAt,
          amountInGrams: input.amountConsumedInGrams,
          dietId: input.dietId,
          foodId: input.foodId,
          mealId: input.mealId,
          calories: input.calories,
          addedSugarsInGrams: input.addedSugarsInGrams,
          carbohydratesInGrams: input.carbohydratesInGrams,
          fatsInGrams: input.fatsInGrams,
          fibersInGrams: input.fibersInGrams,
          proteinsInGrams: input.proteinsInGrams,
          totalSugarsInGrams: input.totalSugarsInGrams,
        },
        include: {
          food: true,
        },
      })

      await tx.nutritionLog.upsert({
        where: {
          userId_date: {
            userId,
            date: input.consumedAt,
          },
        },
        create: {
          userId,
          date: input.consumedAt,
          totalCalories: input.calories,
          totalProteinsInGrams: newEntry.proteinsInGrams ?? 0,
          totalCarbohydratesInGrams: newEntry.carbohydratesInGrams ?? 0,
          totalFatsInGrams: newEntry.fatsInGrams ?? 0,
          totalFibersInGrams: newEntry.fibersInGrams ?? 0,
          totalAddedSugarsInGrams: newEntry.addedSugarsInGrams ?? 0,
          totalSugarsInGrams: newEntry.totalSugarsInGrams ?? 0,
        },
        update: {
          userId,
          date: newEntry.consumedAt,
          totalCalories: {
            increment: newEntry.calories,
          },
          totalProteinsInGrams: {
            increment: newEntry.proteinsInGrams ?? 0,
          },
          totalCarbohydratesInGrams: {
            increment: newEntry.carbohydratesInGrams ?? 0,
          },
          totalFatsInGrams: {
            increment: newEntry.fatsInGrams ?? 0,
          },
          totalFibersInGrams: {
            increment: newEntry.fibersInGrams ?? 0,
          },
          totalAddedSugarsInGrams: {
            increment: newEntry.addedSugarsInGrams ?? 0,
          },
          totalSugarsInGrams: {
            increment: newEntry.totalSugarsInGrams ?? 0,
          },
        },
      })

      return newEntry
    })
  }

  async findManyWhere(input: NutritionEntryWhereInput): Promise<NutritionEntry[]> {
    return this.db.nutritionEntry.findMany({
      where: input,
      orderBy: { consumedAt: "desc" },
    })
  }
}
