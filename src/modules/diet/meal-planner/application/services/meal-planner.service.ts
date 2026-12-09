import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import type { CreateDietMealInput } from "../../../application/types/create-diet.type"
import { RecipeNotFoundError } from "../../../recipe/application/errors/recipe-not-found.error"
import { RecipeRepository } from "../../../recipe/domain/repositories/recipe.repository"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import { MealPlannerFoodRepository } from "../../domain/repositories/meal-planner-food.repository"
import type { PlannerFood, SuggestionCandidate } from "../../domain/repositories/types/planner-food.type"
import type { FoodSuggestion } from "../types/food-suggestion.type"
import type { PlanMealPortionsInput, PlannedMealPortions } from "../types/meal-portion-plan.type"
import type {
  CompleteMealAmountsInput,
  DietPortionPlan,
  PlanDietInput,
  PlanDietMealInput,
  PlannedDietMeal,
} from "../types/plan-diet.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { adaptTargetToDietType } from "../utils/adapt-target-to-diet-type.util"
import { classifyMealKind } from "../utils/classify-meal-kind.util"
import { distributeDailyTarget } from "../utils/distribute-daily-target.util"
import { evaluateMealFit } from "../utils/evaluate-meal-fit.util"
import { evaluateDayStatus, evaluateMealStatus } from "../utils/evaluate-meal-status.util"
import { findUnrecognizedDietLabels } from "../utils/find-unrecognized-diet-labels.util"
import { planMealPortions } from "../utils/plan-meal-portions.util"
import { calculatePlannerFoodNutrients, sumNutrients, ZERO_NUTRIENTS } from "../utils/planner-nutrient-vector.util"
import { rankFoodSuggestions } from "../utils/rank-food-suggestions.util"
import { resolveExcludedFoodTags } from "../utils/resolve-excluded-food-tags.util"
import { resolveNutrientWeights } from "../utils/resolve-nutrient-weights.util"
import { resolveSuggestibleCategories } from "../utils/resolve-suggestible-categories.util"
import { toPlanDietMeals } from "../utils/to-plan-diet-meals.util"

const SUGGESTIONS_PER_MEAL = 3
const HISTORY_WINDOW_IN_DAYS = 120
const DAY_IN_MS = 24 * 60 * 60 * 1000

interface SuggestForMealInput {
  candidates: SuggestionCandidate[]
  mealInput: PlanMealPortionsInput
  plan: PlannedMealPortions
  mealKind: MealKind
  goal: Goal
  excludedTags: FoodTag[]
}

interface ResolveRecipesNutrientsInput {
  userId: string
  language: string
  meals: PlanDietMealInput[]
  foodsById: Map<string, PlannerFood>
}

/**
 * Planeja as quantidades de uma dieta inteira a partir da meta da pessoa: divide a meta do dia entre as refeições,
 * resolve as porções de cada uma e, se pedido, sugere alimentos para as refeições que não fecharam a meta.
 */
@Injectable()
export class MealPlannerService {
  constructor(
    private readonly mealPlannerFoodRepository: MealPlannerFoodRepository,
    private readonly recipeRepository: RecipeRepository,
    private readonly macroTargetService: MacroTargetService,
  ) {}

  async planDiet({
    userId,
    profile,
    dietPreference,
    workoutPreference,
    meals,
    includeSuggestions,
  }: PlanDietInput): Promise<DietPortionPlan> {
    const { macroTarget } = await this.macroTargetService.getOrCalculate({ userId, profile, workoutPreference })
    const dailyTarget = adaptTargetToDietType(
      {
        calories: macroTarget.calories,
        proteinsInGrams: macroTarget.proteinsInGrams,
        carbohydratesInGrams: macroTarget.carbohydratesInGrams,
        fatsInGrams: macroTarget.fatsInGrams,
        fibersInGrams: macroTarget.fibersInGrams,
      },
      dietPreference.dietType,
    )

    const foodsById = await this.findFoods(profile.language, meals)
    const recipesNutrients = await this.resolveRecipesNutrients({
      userId,
      language: profile.language,
      meals,
      foodsById,
    })
    const mealKinds = meals.map(meal => classifyMealKind(meal.scheduledTimeInSeconds))
    const mealTargets = distributeDailyTarget(dailyTarget, mealKinds)
    const weights = resolveNutrientWeights(profile.goal, dietPreference.dietType)
    const excludedTags = resolveExcludedFoodTags(dietPreference)

    const candidates = includeSuggestions
      ? await this.mealPlannerFoodRepository.findSuggestionCandidates({
          language: profile.language,
          userId,
          categories: [...new Set(mealKinds.flatMap(resolveSuggestibleCategories))],
          excludedTags,
          usedSince: new Date(Date.now() - HISTORY_WINDOW_IN_DAYS * DAY_IN_MS),
        })
      : []

    const plannedMeals = meals.map((meal, index): PlannedDietMeal => {
      const mealInput = {
        target: mealTargets[index],
        foods: meal.foods.map(food => ({
          food: this.getFood(foodsById, food.foodId),
          lockedGrams: food.lockedGrams,
          currentGrams: food.currentGrams,
        })),
        fixedNutrients: recipesNutrients[index],
        weights,
      }
      const plan = planMealPortions(mealInput)

      return {
        name: meal.name,
        scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
        kind: mealKinds[index],
        target: mealTargets[index],
        foods: plan.foods.map(plannedFood => ({
          ...plannedFood,
          conflictingTags: plannedFood.food.tags.filter(tag => excludedTags.includes(tag)),
        })),
        recipesNutrients: recipesNutrients[index],
        totals: plan.totals,
        fit: plan.fit,
        hints: plan.hints,
        status: evaluateMealStatus({
          target: mealTargets[index],
          totals: plan.totals,
          fit: plan.fit,
          hints: plan.hints,
        }),
        suggestions: this.suggest({
          candidates,
          mealInput,
          plan,
          mealKind: mealKinds[index],
          goal: profile.goal,
          excludedTags,
        }),
      }
    })

    const totals = sumNutrients(plannedMeals.map(meal => meal.totals))

    return {
      dailyTarget,
      totals,
      fit: evaluateMealFit(totals, dailyTarget),
      status: evaluateDayStatus({ dailyTarget, totals }),
      meals: plannedMeals,
      unrecognizedLabels: findUnrecognizedDietLabels(dietPreference.allergies, dietPreference.restrictions),
    }
  }

  /**
   * Preenche as quantidades que o usuário não informou ao criar ou editar a dieta, usando o planejador. Sem nenhum
   * alimento pendente, devolve as refeições como vieram, sem consultar nada.
   */
  async completeMealAmounts({
    userId,
    profile,
    dietPreference,
    workoutPreference,
    meals,
  }: CompleteMealAmountsInput): Promise<CreateDietMealInput[]> {
    const hasMissingAmount = meals.some(meal => meal.foods.some(food => food.amount === undefined))

    if (!hasMissingAmount) {
      return meals.map(meal => ({
        ...meal,
        foods: meal.foods.flatMap(food =>
          food.amount === undefined ? [] : [{ foodId: food.foodId, amount: food.amount }],
        ),
      }))
    }

    // As preferências só são exigidas quando há quantidade a calcular (a edição de dieta não as exigia antes).
    if (!dietPreference || !workoutPreference) throw new IncompleteAccountError()

    const { unitSystem } = profile
    const plan = await this.planDiet({
      userId,
      profile,
      dietPreference,
      workoutPreference,
      meals: toPlanDietMeals(meals, unitSystem),
      includeSuggestions: false,
    })

    return meals.map((meal, mealIndex) => ({
      ...meal,
      foods: meal.foods.map((food, foodIndex) => ({
        foodId: food.foodId,
        amount: food.amount ?? fromGrams(plan.meals[mealIndex].foods[foodIndex].grams, unitSystem),
      })),
    }))
  }

  private suggest({
    candidates,
    mealInput,
    plan,
    mealKind,
    goal,
    excludedTags,
  }: SuggestForMealInput): FoodSuggestion[] {
    if (candidates.length === 0) return []

    return rankFoodSuggestions({
      meal: mealInput,
      currentPlan: plan,
      mealKind,
      goal,
      excludedTags,
      candidates,
      limit: SUGGESTIONS_PER_MEAL,
    })
  }

  private async findFoods(language: string, meals: PlanDietMealInput[]): Promise<Map<string, PlannerFood>> {
    const foodIds = new Set(
      meals.flatMap(meal => [
        ...meal.foods.map(food => food.foodId),
        ...meal.recipes.flatMap(recipe => (recipe.ingredientFoods ?? []).map(food => food.foodId)),
      ]),
    )

    const foods = await this.mealPlannerFoodRepository.findManyByIds({ language, foodIds: [...foodIds] })

    if (foods.length !== foodIds.size) throw new FoodNotFoundError()

    return new Map(foods.map(food => [food.id, food]))
  }

  private getFood(foodsById: Map<string, PlannerFood>, foodId: string): PlannerFood {
    const food = foodsById.get(foodId)

    if (!food) throw new FoodNotFoundError()

    return food
  }

  /** Receitas entram como parte fixa da refeição: o planejador ajusta os demais alimentos em volta delas. */
  private async resolveRecipesNutrients({
    userId,
    language,
    meals,
    foodsById,
  }: ResolveRecipesNutrientsInput): Promise<PlannerNutrients[]> {
    const recipeIds = [
      ...new Set(meals.flatMap(meal => meal.recipes.flatMap(recipe => (recipe.recipeId ? [recipe.recipeId] : [])))),
    ]
    const existingRecipes = recipeIds.length
      ? await this.recipeRepository.findManyByIds({ language, userId, recipeIds })
      : []

    if (existingRecipes.length !== recipeIds.length) throw new RecipeNotFoundError()

    const existingRecipeNutrients = new Map(
      existingRecipes.map(recipe => [
        recipe.id,
        sumNutrients(
          recipe.ingredientFoods.map(ingredient => ({
            calories: ingredient.calories,
            proteinsInGrams: ingredient.proteinsInGrams,
            carbohydratesInGrams: ingredient.carbohydratesInGrams,
            fatsInGrams: ingredient.fatsInGrams,
            fibersInGrams: ingredient.fibersInGrams ?? 0,
          })),
        ),
      ]),
    )

    return meals.map(meal =>
      sumNutrients(
        meal.recipes.map(recipe => {
          if (recipe.recipeId) return existingRecipeNutrients.get(recipe.recipeId) ?? ZERO_NUTRIENTS

          return sumNutrients(
            (recipe.ingredientFoods ?? []).map(ingredient =>
              calculatePlannerFoodNutrients(this.getFood(foodsById, ingredient.foodId), ingredient.amountInGrams),
            ),
          )
        }),
      ),
    )
  }
}
