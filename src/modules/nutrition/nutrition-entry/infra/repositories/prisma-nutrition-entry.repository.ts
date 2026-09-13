import { Injectable } from "@nestjs/common"
import { Food as PrismaFood } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { Food } from "src/modules/food/domain/entities/food.entity"
import { FoodPresenter } from "src/modules/food/http/presenters/food.presenter"
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository"
import { NutritionEntryWithFood } from "../../domain/entities/nutrition-entry.entity"
import {
  CreateNutritionEntryInput,
  CreateNutritionEntryOutput,
} from "../../domain/repositories/types/create-nutrition-entry.type"
import { FindManyNutritionEntriesInput } from "../../domain/repositories/types/find-many-nutrition-entries.type"

@Injectable()
export class PrismaNutritionEntryRepository extends BaseRepository implements NutritionEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  private resolveName(food: PrismaFood, language: string): Food {
    const rawValue = (food.name as Record<string, string | string[]>)[language]

    const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

    return {
      ...food,
      name: resolvedName ?? "",
    }
  }

  async create({ userId, ...input }: CreateNutritionEntryInput): Promise<CreateNutritionEntryOutput> {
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
        include: { food: true },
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

      return {
        ...newEntry,
        food: FoodPresenter.toHttp({
          food: this.resolveName(newEntry.food, input.language),
        }),
      }
    })
  }

  async findMany(input: FindManyNutritionEntriesInput): Promise<NutritionEntryWithFood[]> {
    const nutritionEntries = await this.db.nutritionEntry.findMany({
      where: input,
      include: { food: { select: { name: true } } },
      orderBy: {
        consumedAt: "desc",
      },
    })

    return nutritionEntries.map(nutritionEntry => ({
      ...nutritionEntry,
      food: { name: nutritionEntry.food.name as Record<string, string | string[]> },
    }))
  }
}
