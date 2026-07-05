import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";
import { CreateNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/create-entry.types";
import { NutritionEntryWithFood } from "src/modules/nutrition/nutrition-entry/application/types/entry-with-food.types";
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository";

@Injectable()
export class PrismaNutritionEntryRepository
  extends BaseRepository
  implements NutritionEntryRepository
{
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async create(
    userId: string,
    data: CreateNutritionEntryInput
  ): Promise<NutritionEntryWithFood> {
    return await this.db.$transaction(async (tx) => {
      const newEntry = await tx.nutritionEntry.create({
        data: {
          userId,
          date: data.date,
          amountInGrams: data.amountInGrams,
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
            date: data.date,
          },
        },
        create: {
          userId,
          calorieInKcal:
            (newEntry.food.caloriePer100gInKcal * newEntry.amountInGrams) / 100,
          proteinInGrams:
            (newEntry.food.proteinPer100gInGrams * newEntry.amountInGrams) /
            100,
          carbInGrams:
            (newEntry.food.carbPer100gInGrams * newEntry.amountInGrams) / 100,
          fatInGrams:
            (newEntry.food.fatPer100gInGrams * newEntry.amountInGrams) / 100,
          date: data.date,
        },
        update: {
          userId,
          date: newEntry.date,
          calorieInKcal: {
            increment:
              (newEntry.food.caloriePer100gInKcal * newEntry.amountInGrams) /
              100,
          },
          proteinInGrams: {
            increment:
              (newEntry.food.proteinPer100gInGrams * newEntry.amountInGrams) /
              100,
          },
          carbInGrams: {
            increment:
              (newEntry.food.carbPer100gInGrams * newEntry.amountInGrams) / 100,
          },
          fatInGrams: {
            increment:
              (newEntry.food.fatPer100gInGrams * newEntry.amountInGrams) / 100,
          },
        },
      });

      return newEntry;
    });
  }
}
