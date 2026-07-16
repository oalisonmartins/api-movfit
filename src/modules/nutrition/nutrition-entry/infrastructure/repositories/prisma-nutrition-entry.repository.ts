import { Injectable } from "@nestjs/common";
import { NutritionEntry } from "generated/prisma/client";
import { NutritionEntryWhereInput } from "generated/prisma/models";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { CreateNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/create-nutrition-entry.type";
import { NutritionEntryWithFood } from "src/modules/nutrition/nutrition-entry/application/types/entry-with-food.types";
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository";

@Injectable()
export class PrismaNutritionEntryRepository extends BaseRepository implements NutritionEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async create(userId: string, data: CreateNutritionEntryInput): Promise<NutritionEntryWithFood> {
    return await this.db.$transaction(async (tx) => {
      const newEntry = await tx.nutritionEntry.create({
        data: {
          userId,
          consumedAt: data.consumedAt,
          amountInGrams: data.amountConsumedInGrams,
          dietId: data.dietId,
          foodId: data.foodId,
          mealId: data.mealId,
        },
        include: {
          food: true,
        },
      });

      await tx.nutritionLog.upsert({
        where: {
          userId_date: {
            userId,
            date: data.consumedAt,
          },
        },
        create: {
          userId,
          caloriesInKcal: (newEntry.food.caloriePer100gInKcal * newEntry.amountInGrams) / 100,
          proteinsInGrams: (newEntry.food.proteinPer100gInGrams * newEntry.amountInGrams) / 100,
          carbsInGrams: (newEntry.food.carbPer100gInGrams * newEntry.amountInGrams) / 100,
          fatsInGrams: (newEntry.food.fatPer100gInGrams * newEntry.amountInGrams) / 100,
          date: data.consumedAt,
        },
        update: {
          userId,
          date: newEntry.consumedAt,
          caloriesInKcal: {
            increment: (newEntry.food.caloriePer100gInKcal * newEntry.amountInGrams) / 100,
          },
          proteinsInGrams: {
            increment: (newEntry.food.proteinPer100gInGrams * newEntry.amountInGrams) / 100,
          },
          carbsInGrams: {
            increment: (newEntry.food.carbPer100gInGrams * newEntry.amountInGrams) / 100,
          },
          fatsInGrams: {
            increment: (newEntry.food.fatPer100gInGrams * newEntry.amountInGrams) / 100,
          },
        },
      });

      return newEntry;
    });
  }

  async findManyWhere(input: NutritionEntryWhereInput): Promise<NutritionEntry[]> {
    return this.db.nutritionEntry.findMany({
      where: input,
      orderBy: { consumedAt: "desc" },
    });
  }
}
