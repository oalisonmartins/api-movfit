import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract"
import { CreateDietInput, CreateDietOutput } from "src/modules/diet/application/types/create-diet.type"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"
import { DietPresenter } from "../../http/presenters/diet.presenter"
import { MealRepository } from "../../meal/domain/repositories/meal.repository"

@Injectable()
export class CreateDietUseCase {
  constructor(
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
      throw new ForbiddenException({
        message: "Complete sua conta para continuar.",
        code: "INCOMPLETE_ACCOUNT",
      })
    }

    if (dietPreference.generationType !== "MANUAL") {
      throw new BadRequestException({
        message: "Troque para a geração de dietas manual ou gere uma automática.",
        code: "INVALID_GENERATION_TYPE",
      })
    }

    const mealsScheduleTime = input.meals.map(dietMeal => dietMeal.scheduledTimeInSeconds)
    const mealsScheduleTimeSet = new Set(mealsScheduleTime)

    if (mealsScheduleTimeSet.size !== mealsScheduleTime.length) {
      throw new ConflictException({
        message: "Já existe uma refeição nesse horário",
        code: "MEAL_TIME_CONFLICT",
      })
    }

    const mealsSortedByScheduleTime = [...input.meals].sort(
      (a, b) => a.scheduledTimeInSeconds - b.scheduledTimeInSeconds,
    )

    for (const dietMeal of mealsSortedByScheduleTime) {
      const foodIds = dietMeal.foods.map(food => food.foodId)
      const foodIdsSet = new Set(foodIds)

      if (foodIdsSet.size !== foodIds.length) {
        throw new ConflictException({
          message: `Alimento duplicado na refeição "${dietMeal.name}"`,
          code: "DUPLICATE_FOOD_INTO_MEAL",
        })
      }
    }

    const computedMeals = await Promise.all(
      mealsSortedByScheduleTime.map(async dietMeal => {
        const mealFoods = await Promise.all(
          dietMeal.foods.map(async dietMealFood => {
            const food = await this.foodRepository.findOne(profile.language, dietMealFood.foodId)

            if (!food) {
              throw new NotFoundException({
                message: `Alimento de ID ${dietMealFood.foodId} não foi encontrado`,
                code: `FOOD_NOT_FOUND`,
              })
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

        const mealTotalMacros = mealFoods.reduce(
          (total, food) => ({
            totalCalories: total.totalCalories + (food.caloriesPer100g * food.amountInGrams) / 100,
            totalProteinsInGrams: total.totalProteinsInGrams + (food.proteinsPer100g * food.amountInGrams) / 100,
            totalCarbohydratesInGrams:
              total.totalCarbohydratesInGrams + (food.carbohydratesPer100g * food.amountInGrams) / 100,
            totalFatsInGrams: total.totalFatsInGrams + (food.fatsPer100g * food.amountInGrams) / 100,
            totalFibersInGrams: food.fibersPer100g
              ? total.totalFibersInGrams + (food.fibersPer100g * food.amountInGrams) / 100
              : total.totalFibersInGrams,
            totalAddedSugarsInGrams: food.addedSugarsPer100g
              ? total.totalAddedSugarsInGrams + (food.addedSugarsPer100g * food.amountInGrams) / 100
              : total.totalAddedSugarsInGrams,
            totalSugarsInGrams: food.totalSugarsPer100g
              ? total.totalSugarsInGrams + (food.totalSugarsPer100g * food.amountInGrams) / 100
              : total.totalSugarsInGrams,
          }),
          {
            totalCalories: 0,
            totalProteinsInGrams: 0,
            totalCarbohydratesInGrams: 0,
            totalFatsInGrams: 0,
            totalFibersInGrams: 0,
            totalAddedSugarsInGrams: 0,
            totalSugarsInGrams: 0,
          },
        )

        return {
          name: dietMeal.name,
          scheduledTimeInSeconds: dietMeal.scheduledTimeInSeconds,
          foods: mealFoods,
          macros: mealTotalMacros,
        }
      }),
    )

    const dietTotalMacros = computedMeals.reduce(
      (total, meal) => ({
        totalCalories: total.totalCalories + meal.macros.totalCalories,
        totalCarbohydratesInGrams: total.totalCarbohydratesInGrams + meal.macros.totalCarbohydratesInGrams,
        totalProteinsInGrams: total.totalProteinsInGrams + meal.macros.totalProteinsInGrams,
        totalFatsInGrams: total.totalFatsInGrams + meal.macros.totalFatsInGrams,
        totalFibersInGrams: total.totalFibersInGrams + meal.macros.totalFibersInGrams,
        totalAddedSugarsInGrams: total.totalAddedSugarsInGrams + meal.macros.totalAddedSugarsInGrams,
        totalSugarsInGrams: total.totalSugarsInGrams + meal.macros.totalSugarsInGrams,
      }),
      {
        totalCalories: 0,
        totalProteinsInGrams: 0,
        totalCarbohydratesInGrams: 0,
        totalFatsInGrams: 0,
        totalFibersInGrams: 0,
        totalAddedSugarsInGrams: 0,
        totalSugarsInGrams: 0,
      },
    )

    return await this.transaction.run(async tx => {
      const activeDiet = await tx.diet.findFirst({
        where: { userId, isActive: true },
      })

      if (activeDiet) {
        await tx.diet.update({
          where: { id: activeDiet.id, userId },
          data: { isActive: false },
        })
      }

      const { macroTarget } = await this.macroTarget.getOrCalculate({
        userId,
        profile,
        dietPreference,
        workoutPreference,
      })

      const createdDiet = await tx.diet.create({
        data: {
          userId,
          macroTargetId: macroTarget.id,
          goal: input.goal,
          isActive: true,
          ...dietTotalMacros,
        },
      })

      for (const meal of computedMeals) {
        await this.mealRepository.create({
          userId,
          dietId: createdDiet.id,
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
          ...meal.macros,
        })
      }

      return {
        diet: DietPresenter.toHttp({ diet: createdDiet }),
      }
    })
  }
}
