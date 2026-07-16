import { Injectable, NotFoundException } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository";
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository";
import { AddNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/add-nutrition-entry.type";
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository";

@Injectable()
export class AddNutritionEntryUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly mealRepository: MealRepository,
    private readonly dietRepository: DietRepository
  ) {}

  async execute(input: AddNutritionEntryInput) {
    const timezone = this.requestContext.getTimezone();
    const userId = this.requestContext.getUserId();

    let mealId: string;
    let dietId: string;

    if (!input.mealId) {
      const now = new Date();
      const nowInSeconds = now
        .toLocaleTimeString("pt-BR", { timeZone: timezone, hour12: false })
        .split(":")
        .reduce((acc, val, i) => acc + Number(val) * [3600, 60, 1][i], 0);

      const currentMeal = await this.mealRepository.findOne(userId, nowInSeconds);

      if (!currentMeal) {
        throw new NotFoundException({
          message: "Refeição atual não encontrada",
          code: "DIET_MEAL_NOT_FOUND",
        });
      }

      mealId = currentMeal.id;
    } else {
      mealId = input.mealId;
    }

    if (!input.dietId) {
      const mealDiet = await this.dietRepository.findOneByMealAndUserId(mealId, userId);

      if (!mealDiet) {
        throw new NotFoundException({
          message: "Nenhuma dieta encontrada",
          code: "DIET_NOT_FOUND",
        });
      }

      dietId = mealDiet.id;
    } else {
      dietId = input.dietId;
    }

    const nutritionEntry = await this.nutritionEntryRepository.create(userId, {
      consumedAt: input.consumedAt,
      amountConsumedInGrams: input.amountConsumedInGrams,
      foodId: input.foodId,
      dietId,
      mealId,
    });

    return {
      id: nutritionEntry.id,
      date: nutritionEntry.consumedAt,
      foodCoverImageUrl: nutritionEntry.food.coverImageUrl,
      carbsInGrams: (nutritionEntry.food.carbPer100gInGrams * nutritionEntry.amountInGrams) / 100,
      fatsInGrams: (nutritionEntry.food.fatPer100gInGrams * nutritionEntry.amountInGrams) / 100,
      proteinsInGrams: (nutritionEntry.food.proteinPer100gInGrams * nutritionEntry.amountInGrams) / 100,
    };
  }
}
