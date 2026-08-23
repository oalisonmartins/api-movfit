import { Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { AddNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/add-nutrition-entry.type"
import { NutritionEntryRepository } from "src/modules/nutrition/nutrition-entry/domain/repositories/nutrition-entry.repository"

@Injectable()
export class AddNutritionEntryUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly mealRepository: MealRepository,
    private readonly dietRepository: DietRepository,
    private readonly foodRepository: FoodRepository,
  ) {}

  async execute(input: AddNutritionEntryInput) {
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

      const currentMeal = await this.mealRepository.findOne(userId, nowInSeconds)

      if (!currentMeal) {
        throw new NotFoundException({
          message: "Refeição atual não encontrada",
          code: "DIET_MEAL_NOT_FOUND",
        })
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
        throw new NotFoundException({
          message: "Nenhuma dieta encontrada",
          code: "DIET_NOT_FOUND",
        })
      }

      dietId = mealDiet.id
    } else {
      dietId = input.dietId
    }

    const nutritionEntryFood = await this.foodRepository.findOne(language, input.foodId)

    if (!nutritionEntryFood) {
      throw new NotFoundException({
        message: "O alimento especificado não foi encontrado.",
        code: "SPECIFIED_FOOD_NOT_FOUND",
      })
    }

    const nutritionEntry = await this.nutritionEntryRepository.create(userId, {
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
      id: nutritionEntry.id,
      date: nutritionEntry.consumedAt,
      foodCoverImageUrl: nutritionEntry.food.coverImageUrl,
      carbohydratesInGrams: nutritionEntry.carbohydratesInGrams,
      fatsInGrams: nutritionEntry.fatsInGrams,
      proteinsInGrams: nutritionEntry.proteinsInGrams,
      fibersInGrams: nutritionEntry.fibersInGrams,
      addedSugarsInGrams: nutritionEntry.addedSugarsInGrams,
      totalSugarsInGrams: nutritionEntry.totalSugarsInGrams,
    }
  }
}
