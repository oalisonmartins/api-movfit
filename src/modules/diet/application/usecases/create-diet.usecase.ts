import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract"
import { CreateDietInput, CreateDietOutput } from "src/modules/diet/http/types/create-diet.types"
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

    // TODO: Melhorar o fluxo e criar presenter:

    const { goal: dietGoal, meals: dietMeals } = input

    const mealsScheduleTime = dietMeals.map((dietMeal) => dietMeal.scheduledTimeInSeconds)
    const mealsScheduleTimeSet = new Set(mealsScheduleTime)

    if (mealsScheduleTimeSet.size !== mealsScheduleTime.length) {
      throw new ConflictException({
        message: "Já existe uma refeição nesse horário",
        code: "MEAL_TIME_CONFLICT",
      })
    }

    const mealsSortedByScheduleTime = dietMeals.sort((a, b) => a.scheduledTimeInSeconds - b.scheduledTimeInSeconds)

    const foodsIds = new Set(mealsSortedByScheduleTime.flatMap((meal) => meal.foods.map((food) => food.foodId)))
    const foods = await this.foodRepository.findManyByIds([...foodsIds])
    const foodsMap = new Map(foods.map((food) => [food.id, food]))

    const computedMeals = mealsSortedByScheduleTime.map((dietMeal) => {
      const mealFoods = dietMeal.foods.map((dietMealFood) => {
        const food = foodsMap.get(dietMealFood.foodId)

        if (!food) {
          throw new NotFoundException({
            message: `O alimento com ID: ${dietMealFood.foodId} não foi encontrado`,
            code: `FOOD_NOT_FOUND`,
          })
        }

        return {
          foodId: food.id,
          caloriePer100gInKcal: food.caloriesPer100gInKcal,
          proteinPer100gInGrams: food.proteinsPer100gInGrams,
          carbPer100gInGrams: food.carbsPer100gInGrams,
          fatPer100gInGrams: food.fatsPer100gInGrams,
          amountInGrams: dietMealFood.amountInGrams,
        }
      })

      const mealTotalMacros = mealFoods.reduce(
        (total, food) => ({
          caloriesInKcal: total.caloriesInKcal + (food.caloriePer100gInKcal * food.amountInGrams) / 100,
          proteinsInGrams: total.proteinsInGrams + (food.proteinPer100gInGrams * food.amountInGrams) / 100,
          carbsInGrams: total.carbsInGrams + (food.carbPer100gInGrams * food.amountInGrams) / 100,
          fatsInGrams: total.fatsInGrams + (food.fatPer100gInGrams * food.amountInGrams) / 100,
        }),
        {
          caloriesInKcal: 0,
          proteinsInGrams: 0,
          carbsInGrams: 0,
          fatsInGrams: 0,
        },
      )

      return {
        name: dietMeal.name,
        scheduledTimeInSeconds: dietMeal.scheduledTimeInSeconds,
        foods: mealFoods,
        totalMacros: mealTotalMacros,
      }
    })

    const dietTotalMacros = computedMeals.reduce(
      (total, meal) => ({
        caloriesInKcal: total.caloriesInKcal + meal.totalMacros.caloriesInKcal,
        carbsInGrams: total.carbsInGrams + meal.totalMacros.carbsInGrams,
        fatsInGrams: total.fatsInGrams + meal.totalMacros.fatsInGrams,
        proteinsInGrams: total.proteinsInGrams + meal.totalMacros.proteinsInGrams,
      }),
      {
        caloriesInKcal: 0,
        carbsInGrams: 0,
        fatsInGrams: 0,
        proteinsInGrams: 0,
      },
    )

    return await this.transaction.run(async (tx) => {
      const activeDiet = await tx.diet.findFirst({
        where: { userId, isActive: true },
      })

      if (activeDiet) {
        await tx.diet.update({
          where: { id: activeDiet.id, userId },
          data: { isActive: false },
        })
      }

      const { macroTarget } = await this.macroTarget.getOrCalculate(userId, profile, dietPreference, workoutPreference)

      const createdDiet = await tx.diet.create({
        data: {
          userId,
          macroTargetId: macroTarget.id,
          goal: dietGoal,
          totalCaloriesInKcal: dietTotalMacros.caloriesInKcal,
          totalCarbsInGrams: dietTotalMacros.carbsInGrams,
          totalFatsInGrams: dietTotalMacros.fatsInGrams,
          totalProteinsInGrams: dietTotalMacros.proteinsInGrams,
          isActive: true,
        },
      })

      await Promise.all(
        computedMeals.map((meal) =>
          tx.meal.create({
            data: {
              userId,
              dietId: createdDiet.id,
              name: meal.name,
              scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
              foods: {
                createMany: {
                  data: meal.foods.map((food) => ({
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
        totalCaloriesInKcal: createdDiet.totalCaloriesInKcal,
        totalProteinsInGrams: createdDiet.totalProteinsInGrams,
        totalCarbsInGrams: createdDiet.totalCarbsInGrams,
        totalFatsInGrams: createdDiet.totalFatsInGrams,
      }
    })
  }
}
