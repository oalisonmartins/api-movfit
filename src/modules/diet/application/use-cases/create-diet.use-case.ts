import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { CreateDietInput, CreateDietOutput } from "src/modules/diet/application/types/create-diet.type"
import { sortMealsByScheduleTime } from "src/modules/diet/application/utils/sort-meals-by-schedule-time.util"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { DietPresenter } from "../../http/presenters/diet.presenter"
import { MealRepository } from "../../meal/domain/repositories/meal.repository"
import { DuplicatedFoodIntoMealError } from "../errors/duplicated-food-into-meal.error"
import { MealTimeConflictError } from "../errors/meal-time-conflict.error"
import { calculateDietTotalMacros } from "../utils/calculate-diet-total-macros.util"
import { calculateMealTotalMacros } from "../utils/calculate-meal-total-macros.util"

@Injectable()
export class CreateDietUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly mealRepository: MealRepository,
    private readonly macroTarget: MacroTargetService,
  ) {}

  async execute(input: CreateDietInput): Promise<CreateDietOutput> {
    const userId = this.requestContext.getUserId()

    const [profile, dietPreference, workoutPreference] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const isIncompleteAccount = !profile || !dietPreference || !workoutPreference

    if (isIncompleteAccount) {
      throw new IncompleteAccountError()
    }

    const mealsScheduleTime = input.meals.map(dietMeal => dietMeal.scheduledTimeInSeconds)
    const mealsScheduleTimeSet = new Set(mealsScheduleTime)

    if (mealsScheduleTimeSet.size !== mealsScheduleTime.length) {
      throw new MealTimeConflictError()
    }

    const mealsSortedByScheduleTime = sortMealsByScheduleTime(input.meals)

    for (const { foods } of mealsSortedByScheduleTime) {
      const foodIds = foods.map(food => food.foodId)
      const foodIdsSet = new Set(foodIds)

      if (foodIdsSet.size !== foodIds.length) {
        throw new DuplicatedFoodIntoMealError()
      }
    }

    const computedMeals = await Promise.all(
      mealsSortedByScheduleTime.map(async dietMeal => {
        const mealFoods = await Promise.all(
          dietMeal.foods.map(async dietMealFood => {
            const food = await this.foodRepository.findOne(profile.language, dietMealFood.foodId)

            if (!food) {
              throw new FoodNotFoundError()
            }

            return {
              foodId: food.id,
              name: food.name,
              caloriesPer100g: food.caloriesPer100g,
              proteinsPer100g: food.proteinsPer100g,
              carbohydratesPer100g: food.carbohydratesPer100g,
              fatsPer100g: food.fatsPer100g,
              fibersPer100g: food.fibersPer100g,
              addedSugarsPer100g: food.addedSugarsPer100g,
              totalSugarsPer100g: food.totalSugarsPer100g,
              amountInGrams: dietMealFood.amountInGrams,
            }
          }),
        )

        const mealTotalMacros = calculateMealTotalMacros(mealFoods)

        return {
          name: dietMeal.name,
          scheduledTimeInSeconds: dietMeal.scheduledTimeInSeconds,
          foods: mealFoods,
          macros: mealTotalMacros,
        }
      }),
    )

    const dietTotalMacros = calculateDietTotalMacros(computedMeals)

    const createdDiet = await this.transaction.run(async () => {
      await this.dietRepository.deactivateActive(userId)

      const { macroTarget } = await this.macroTarget.getOrCalculate({
        userId,
        profile,
        workoutPreference,
      })

      const diet = await this.dietRepository.create({
        userId,
        name: input.name,
        macroTargetId: macroTarget.id,
        goal: profile.goal,
        ...dietTotalMacros,
      })

      for (const meal of computedMeals) {
        await this.mealRepository.create({
          userId,
          dietId: diet.id,
          name: meal.name,
          foods: meal.foods.map(food => ({
            foodId: food.foodId,
            amountInGrams: food.amountInGrams,
            addedSugarsInGrams: food.addedSugarsPer100g ? (food.addedSugarsPer100g * food.amountInGrams) / 100 : null,
            calories: (food.caloriesPer100g * food.amountInGrams) / 100,
            carbohydratesInGrams: (food.carbohydratesPer100g * food.amountInGrams) / 100,
            fatsInGrams: (food.fatsPer100g * food.amountInGrams) / 100,
            fibersInGrams: food.fibersPer100g ? (food.fibersPer100g * food.amountInGrams) / 100 : null,
            proteinsInGrams: (food.proteinsPer100g * food.amountInGrams) / 100,
            totalSugarsInGrams: food.totalSugarsPer100g ? (food.totalSugarsPer100g * food.amountInGrams) / 100 : null,
          })),
          scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
        })
      }

      return diet
    })

    return {
      diet: DietPresenter.toHttp({
        diet: createdDiet,
      }),
    }
  }
}
