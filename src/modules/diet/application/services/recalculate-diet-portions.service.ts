import { Injectable, Logger } from "@nestjs/common"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { MealRepository } from "../../meal/domain/repositories/meal.repository"
import { MealPlannerService } from "../../meal-planner/application/services/meal-planner.service"
import type { DietMealDraftInput } from "../types/create-diet.type"
import type { RecalculateDietInput, RecalculateDietPortionsInput } from "../types/recalculate-diet-portions.type"
import { calculateDietTotalMacros } from "../utils/calculate-diet-total-macros.util"
import { DietMealsService } from "./diet-meals.service"

/**
 * Recalcula as quantidades de todas as dietas da pessoa a partir da meta atual (depois que ela aceita uma nova
 * meta). Os alimentos e receitas continuam os mesmos; só as porções são replanejadas, com as receitas como parte
 * fixa da refeição, e o histórico de registros continua ligado às refeições. A falha em uma dieta não impede as
 * outras: a meta nova já foi aceita.
 */
@Injectable()
export class RecalculateDietPortionsService {
  private readonly logger = new Logger(RecalculateDietPortionsService.name)

  constructor(
    private readonly dietRepository: DietRepository,
    private readonly mealRepository: MealRepository,
    private readonly mealPlanner: MealPlannerService,
    private readonly dietMeals: DietMealsService,
  ) {}

  async recalculateForUser({
    userId,
    profile,
    dietPreference,
    workoutPreference,
  }: RecalculateDietPortionsInput): Promise<void> {
    const diets = await this.dietRepository.findMany(userId)

    for (const diet of diets) {
      try {
        await this.recalculateDiet({ userId, dietId: diet.id, profile, dietPreference, workoutPreference })
      } catch (error) {
        this.logger.warn(
          `Falha ao recalcular as porções da dieta ${diet.id}`,
          error instanceof Error ? error.stack : error,
        )
      }
    }
  }

  private async recalculateDiet({
    userId,
    dietId,
    profile,
    dietPreference,
    workoutPreference,
  }: RecalculateDietInput): Promise<void> {
    const meals = await this.mealRepository.findManyByDietId({ language: profile.language, userId, dietId })

    if (!meals.some(meal => meal.foods.length > 0)) return

    const drafts: DietMealDraftInput[] = meals.map(meal => ({
      name: meal.name,
      scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
      foods: meal.foods.map(food => ({ foodId: food.foodId })),
      recipes: meal.recipes.map(recipe => ({ recipeId: recipe.recipeId })),
    }))

    const completedMeals = await this.mealPlanner.completeMealAmounts({
      userId,
      profile,
      dietPreference,
      workoutPreference,
      meals: drafts,
    })

    const computedMeals = await this.dietMeals.build({
      userId,
      language: profile.language,
      unitSystem: profile.unitSystem,
      meals: completedMeals,
    })

    await this.dietRepository.updatePortions(userId, dietId, {
      meals: computedMeals.map(meal => ({ name: meal.name, foods: meal.foods })),
      ...calculateDietTotalMacros(computedMeals),
    })
  }
}
