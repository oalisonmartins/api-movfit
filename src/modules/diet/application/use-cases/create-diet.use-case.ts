import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract"
import { CreateDietInput, CreateDietOutput } from "src/modules/diet/application/types/create-diet.types"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"

@Injectable()
export class CreateDietUsecase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly macroTarget: MacroTargetService,
  ) {}

  async execute(input: CreateDietInput): Promise<CreateDietOutput> {
    const userId = this.requestContext.getUserId()

    const profile = await this.profileRepository.findOne(userId)
    const dietPreference = await this.dietPreferenceRepository.findOne(userId)
    const workoutPreference = await this.workoutPreferenceRepository.findOne(userId)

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

    const { goal: dietGoal, meals: dietMeals } = input

    const mealsScheduleTime = dietMeals.map(dietMeal => dietMeal.scheduledTimeInSeconds)
    const mealsScheduleTimeSet = new Set(mealsScheduleTime)

    if (mealsScheduleTimeSet.size !== mealsScheduleTime.length) {
      throw new ConflictException({
        message: "Já existe uma refeição nesse horário",
        code: "MEAL_TIME_CONFLICT",
      })
    }

    const mealsSortedByScheduleTime = [...dietMeals].sort((a, b) => a.scheduledTimeInSeconds - b.scheduledTimeInSeconds)

    for (const dietMeal of mealsSortedByScheduleTime) {
      const foodIds = dietMeal.foods.map(food => food.foodId)
      const foodIdsSet = new Set(foodIds)

      if (foodIdsSet.size !== foodIds.length) {
        throw new ConflictException({
          message: `Alimento duplicado na refeição "${dietMeal.name}"`,
          code: "DUPLICATE_FOOD_IN_MEAL",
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
            calories: total.calories + (food.caloriesPer100g * food.amountInGrams) / 100,
            proteinsInGrams: food.proteinsPer100g
              ? total.proteinsInGrams + (food.proteinsPer100g * food.amountInGrams) / 100
              : total.proteinsInGrams,
            carbohydratesInGrams: food.carbohydratesPer100g
              ? total.carbohydratesInGrams + (food.carbohydratesPer100g * food.amountInGrams) / 100
              : total.carbohydratesInGrams,
            fatsInGrams: food.fatsPer100g
              ? total.fatsInGrams + (food.fatsPer100g * food.amountInGrams) / 100
              : total.fatsInGrams,
            fibersInGrams: food.fibersPer100g
              ? total.fibersInGrams + (food.fibersPer100g * food.amountInGrams) / 100
              : total.fibersInGrams,
            addedSugarsInGrams: food.addedSugarsPer100g
              ? total.addedSugarsInGrams + (food.addedSugarsPer100g * food.amountInGrams) / 100
              : total.addedSugarsInGrams,
            totalSugarsInGrams: food.totalSugarsPer100g
              ? total.totalSugarsInGrams + (food.totalSugarsPer100g * food.amountInGrams) / 100
              : total.totalSugarsInGrams,
          }),
          {
            calories: 0,
            proteinsInGrams: 0,
            carbohydratesInGrams: 0,
            fatsInGrams: 0,
            fibersInGrams: 0,
            addedSugarsInGrams: 0,
            totalSugarsInGrams: 0,
          },
        )

        return {
          name: dietMeal.name,
          scheduledTimeInSeconds: dietMeal.scheduledTimeInSeconds,
          foods: mealFoods,
          totalMacros: mealTotalMacros,
        }
      }),
    )

    const dietTotalMacros = computedMeals.reduce(
      (total, meal) => ({
        calories: total.calories + meal.totalMacros.calories,
        carbohydratesInGrams: total.carbohydratesInGrams + meal.totalMacros.carbohydratesInGrams,
        proteinsInGrams: total.proteinsInGrams + meal.totalMacros.proteinsInGrams,
        fatsInGrams: total.fatsInGrams + meal.totalMacros.fatsInGrams,
        fibersInGrams: total.fibersInGrams + meal.totalMacros.fibersInGrams,
        addedSugarsInGrams: total.addedSugarsInGrams + meal.totalMacros.addedSugarsInGrams,
        totalSugarsInGrams: total.totalSugarsInGrams + meal.totalMacros.totalSugarsInGrams,
      }),
      {
        calories: 0,
        proteinsInGrams: 0,
        carbohydratesInGrams: 0,
        fatsInGrams: 0,
        fibersInGrams: 0,
        addedSugarsInGrams: 0,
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
          goal: dietGoal,
          totalCalories: dietTotalMacros.calories,
          totalCarbohydratesInGrams: dietTotalMacros.carbohydratesInGrams,
          totalFatsInGrams: dietTotalMacros.fatsInGrams,
          totalProteinsInGrams: dietTotalMacros.proteinsInGrams,
          totalFibersInGrams: dietTotalMacros.fibersInGrams,
          totalAddedSugarsInGrams: dietTotalMacros.addedSugarsInGrams,
          totalSugarsInGrams: dietTotalMacros.totalSugarsInGrams,
          isActive: true,
        },
      })

      await Promise.all(
        computedMeals.map(meal =>
          tx.meal.create({
            data: {
              userId,
              dietId: createdDiet.id,
              name: meal.name,
              scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
              foods: {
                createMany: {
                  data: meal.foods.map(food => ({
                    amountInGrams: food.amountInGrams,
                    foodId: food.foodId,
                  })),
                },
              },
            },
          }),
        ),
      )

      return {
        id: createdDiet.id,
        goal: createdDiet.goal,
        totalCalories: createdDiet.totalCalories,
        totalCarbohydratesInGrams: createdDiet.totalCarbohydratesInGrams,
        totalFatsInGrams: createdDiet.totalFatsInGrams,
        totalProteinsInGrams: createdDiet.totalProteinsInGrams,
        totalFibersInGrams: createdDiet.totalFibersInGrams,
        totalAddedSugarsInGrams: createdDiet.totalAddedSugarsInGrams,
        totalSugarsInGrams: createdDiet.totalSugarsInGrams,
      }
    })
  }
}
