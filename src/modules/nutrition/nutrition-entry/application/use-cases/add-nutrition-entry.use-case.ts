import { Injectable } from "@nestjs/common"
import { DietNotFoundError } from "src/modules/diet/application/errors/diet-not-found.error"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import {
  AddNutritionEntryInput,
  AddNutritionEntryOutput,
} from "src/modules/nutrition/nutrition-entry/application/types/add-nutrition-entry.type"
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NutritionEntryPresenter } from "../../http/presenters/nutrition-entry.presenter"
import { DietMealNotFoundError } from "../errors/diet-meal-not-found.error"

@Injectable()
export class AddNutritionEntryUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly mealRepository: MealRepository,
    private readonly dietRepository: DietRepository,
    private readonly foodRepository: FoodRepository,
  ) {}

  async execute(input: AddNutritionEntryInput): Promise<AddNutritionEntryOutput> {
    const timezone = this.requestContext.getTimezone()
    const language = this.requestContext.getLanguage()
    const userId = this.requestContext.getUserId()

    let mealId: string
    let dietId: string

    if (!input.mealId) {
      const now = new Date()
      const nowInSeconds = now
        .toLocaleTimeString("pt-BR", { timeZone: timezone, hour12: false })
        .split(":")
        .reduce((acc, val, i) => acc + Number(val) * [3600, 60, 1][i], 0)

      const currentMeal = await this.mealRepository.findOne({
        userId,
        scheduledTimeInSeconds: nowInSeconds,
      })

      if (!currentMeal) {
        throw new DietMealNotFoundError()
      }

      mealId = currentMeal.id
    } else {
      mealId = input.mealId
    }

    if (!input.dietId) {
      const mealDiet = await this.dietRepository.findOne({
        userId,
        meals: {
          some: {
            id: mealId,
          },
        },
      })

      if (!mealDiet) {
        throw new DietNotFoundError()
      }

      dietId = mealDiet.id
    } else {
      dietId = input.dietId
    }

    const nutritionEntryFood = await this.foodRepository.findOne(language, input.foodId)

    if (!nutritionEntryFood) {
      throw new FoodNotFoundError()
    }

    const nutritionEntry = await this.nutritionEntryRepository.create({
      userId,
      language,
      consumedAt: input.consumedAt,
      amountConsumedInGrams: input.amountConsumedInGrams,
      foodId: input.foodId,
      dietId,
      mealId,
      calories: (nutritionEntryFood.caloriesPer100g * input.amountConsumedInGrams) / 100,
      carbohydratesInGrams: nutritionEntryFood.carbohydratesPer100g
        ? (nutritionEntryFood.carbohydratesPer100g * input.amountConsumedInGrams) / 100
        : null,
      fatsInGrams: nutritionEntryFood.fatsPer100g
        ? (nutritionEntryFood.fatsPer100g * input.amountConsumedInGrams) / 100
        : null,
      proteinsInGrams: nutritionEntryFood.proteinsPer100g
        ? (nutritionEntryFood.proteinsPer100g * input.amountConsumedInGrams) / 100
        : null,
      fibersInGrams: nutritionEntryFood.fibersPer100g
        ? (nutritionEntryFood.fibersPer100g * input.amountConsumedInGrams) / 100
        : null,
      addedSugarsInGrams: nutritionEntryFood.addedSugarsPer100g
        ? (nutritionEntryFood.addedSugarsPer100g * input.amountConsumedInGrams) / 100
        : null,
      totalSugarsInGrams: nutritionEntryFood.totalSugarsPer100g
        ? (nutritionEntryFood.totalSugarsPer100g * input.amountConsumedInGrams) / 100
        : null,
    })

    return {
      nutritionEntry: NutritionEntryPresenter.toHttp({
        nutritionEntry,
        nutritionEntryFood: nutritionEntry.food,
      }),
    }
  }
}
