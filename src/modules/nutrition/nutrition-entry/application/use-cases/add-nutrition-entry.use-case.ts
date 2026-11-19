import { Injectable } from "@nestjs/common"
import { Meal } from "generated/prisma/client"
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
import { getSecondsSinceStartOfDayInTimezone } from "src/shared/utils/get-seconds-since-start-of-day-in-timezone.util"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { toGrams } from "src/shared/utils/to-grams.util"
import { NutritionEntryPresenter } from "../../http/presenters/nutrition-entry.presenter"
import { DietMealNotFoundError } from "../errors/diet-meal-not-found.error"

interface ResolveMealInput {
  input: AddNutritionEntryInput
  userId: string
  timezone: string
}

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
    // Os macros do catálogo são por 100 g: a porção é sempre persistida e calculada em gramas.
    const amountConsumedInGrams = toGrams(input.amountConsumed, this.requestContext.getUnitSystem())

    const meal = await this.resolveMeal({ input, userId, timezone })

    const nutritionEntryFood = await this.foodRepository.findOne(language, input.foodId)

    if (!nutritionEntryFood) {
      throw new FoodNotFoundError()
    }

    const nutritionEntry = await this.nutritionEntryRepository.create({
      userId,
      language,
      consumedAt: input.consumedAt,
      logDate: toCalendarDayInTimezone({ date: input.consumedAt, timezone }),
      amountConsumedInGrams,
      foodId: input.foodId,
      dietId: meal.dietId,
      mealId: meal.id,
      calories: (nutritionEntryFood.caloriesPer100g * amountConsumedInGrams) / 100,
      carbohydratesInGrams: nutritionEntryFood.carbohydratesPer100g
        ? (nutritionEntryFood.carbohydratesPer100g * amountConsumedInGrams) / 100
        : null,
      fatsInGrams: nutritionEntryFood.fatsPer100g
        ? (nutritionEntryFood.fatsPer100g * amountConsumedInGrams) / 100
        : null,
      proteinsInGrams: nutritionEntryFood.proteinsPer100g
        ? (nutritionEntryFood.proteinsPer100g * amountConsumedInGrams) / 100
        : null,
      fibersInGrams: nutritionEntryFood.fibersPer100g
        ? (nutritionEntryFood.fibersPer100g * amountConsumedInGrams) / 100
        : null,
      addedSugarsInGrams: nutritionEntryFood.addedSugarsPer100g
        ? (nutritionEntryFood.addedSugarsPer100g * amountConsumedInGrams) / 100
        : null,
      totalSugarsInGrams: nutritionEntryFood.totalSugarsPer100g
        ? (nutritionEntryFood.totalSugarsPer100g * amountConsumedInGrams) / 100
        : null,
    })

    return {
      nutritionEntry: NutritionEntryPresenter.toHttp({
        nutritionEntry,
        nutritionEntryFood: nutritionEntry.food,
      }),
    }
  }

  /**
   * Resolve a refeição do usuário: pelo `mealId` informado ou, na falta dele, pelo horário de consumo
   * (na dieta informada ou na dieta ativa). Garante que refeição e dieta pertencem ao usuário.
   */
  private async resolveMeal({ input, userId, timezone }: ResolveMealInput): Promise<Meal> {
    if (input.mealId) {
      const meal = await this.mealRepository.findById({ userId, mealId: input.mealId })

      if (!meal) {
        throw new DietMealNotFoundError()
      }

      if (input.dietId && input.dietId !== meal.dietId) {
        throw new DietNotFoundError()
      }

      return meal
    }

    if (input.dietId) {
      const diet = await this.dietRepository.findOne(userId, { id: input.dietId })

      if (!diet) {
        throw new DietNotFoundError()
      }
    }

    const meal = await this.mealRepository.findOne({
      userId,
      dietId: input.dietId,
      scheduledTimeInSeconds: getSecondsSinceStartOfDayInTimezone({ date: input.consumedAt, timezone }),
    })

    if (!meal) {
      throw new DietMealNotFoundError()
    }

    return meal
  }
}
