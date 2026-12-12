import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import type { FoodSuggestion } from "../../application/types/food-suggestion.type"
import type { HouseholdMeasure } from "../../application/types/household-portion-option.type"
import type { PlannedDietMeal, PlannedDietMealFood } from "../../application/types/plan-diet.type"
import type { PlanDietPortionsOutput } from "../../application/types/plan-diet-portions.type"
import type { FoodSuggestionReason } from "../../domain/enums/food-suggestion-reason.enum"
import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import {
  type DayStatusHttpOutput,
  type MealFitHttpOutput,
  type MealStatusHttpOutput,
  type PlannerNutrientsHttpOutput,
  PlannerNutritionPresenter,
} from "./planner-nutrition.presenter"

export interface PlannedFoodSummaryHttpOutput {
  id: string
  name: string
  category: FoodCategory | null
  nutriScore: string | null
}

export interface HouseholdMeasureHttpOutput {
  unit: HouseholdUnit
  quantity: number
  amountPerUnit: number
}

export interface PlannedMealFoodHttpOutput {
  food: PlannedFoodSummaryHttpOutput
  amount: number
  isLocked: boolean
  householdMeasure: HouseholdMeasureHttpOutput | null
  nutrients: PlannerNutrientsHttpOutput
  conflictingTags: FoodTag[]
}

export interface FoodSuggestionHttpOutput {
  food: PlannedFoodSummaryHttpOutput
  amount: number
  householdMeasure: HouseholdMeasureHttpOutput | null
  reason: FoodSuggestionReason
  resultingStatus: MealFitStatus
  isFromHistory: boolean
}

export interface PlannedMealHttpOutput {
  name: string
  scheduledTimeInSeconds: number
  kind: MealKind
  target: PlannerNutrientsHttpOutput
  totals: PlannerNutrientsHttpOutput
  fit: MealFitHttpOutput
  hints: MealPlanHint[]
  status: MealStatusHttpOutput
  foods: PlannedMealFoodHttpOutput[]
  recipesNutrients: PlannerNutrientsHttpOutput
  suggestions: FoodSuggestionHttpOutput[]
}

export interface DietPortionsHttpOutput {
  unitSystem: UnitSystem
  unrecognizedLabels: string[]
  dailyTarget: PlannerNutrientsHttpOutput
  totals: PlannerNutrientsHttpOutput
  fit: MealFitHttpOutput
  status: DayStatusHttpOutput
  meals: PlannedMealHttpOutput[]
}

export interface DietPortionsHttpResponse {
  dietPortions: DietPortionsHttpOutput
}

export class DietPortionsPresenter {
  static toHttp({
    unitSystem,
    dailyTarget,
    fit,
    meals,
    status,
    totals,
    unrecognizedLabels,
  }: PlanDietPortionsOutput): DietPortionsHttpResponse {
    return {
      dietPortions: {
        unitSystem,
        unrecognizedLabels,
        dailyTarget: PlannerNutritionPresenter.toNutrientsHttp(dailyTarget),
        totals: PlannerNutritionPresenter.toNutrientsHttp(totals),
        fit: PlannerNutritionPresenter.toFitHttp(fit),
        status: PlannerNutritionPresenter.toDayStatusHttp(status),
        meals: meals.map(meal => DietPortionsPresenter.toMealHttp(meal, unitSystem)),
      },
    }
  }

  private static toMealHttp(meal: PlannedDietMeal, unitSystem: UnitSystem): PlannedMealHttpOutput {
    return {
      name: meal.name,
      scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
      kind: meal.kind,
      target: PlannerNutritionPresenter.toNutrientsHttp(meal.target),
      totals: PlannerNutritionPresenter.toNutrientsHttp(meal.totals),
      fit: PlannerNutritionPresenter.toFitHttp(meal.fit),
      hints: meal.hints,
      status: PlannerNutritionPresenter.toMealStatusHttp(meal.status),
      foods: meal.foods.map(food => DietPortionsPresenter.toPlannedFoodHttp(food, unitSystem)),
      recipesNutrients: PlannerNutritionPresenter.toNutrientsHttp(meal.recipesNutrients),
      suggestions: meal.suggestions.map(suggestion => DietPortionsPresenter.toSuggestionHttp(suggestion, unitSystem)),
    }
  }

  private static toSuggestionHttp(suggestion: FoodSuggestion, unitSystem: UnitSystem): FoodSuggestionHttpOutput {
    return {
      food: DietPortionsPresenter.toFoodSummaryHttp(suggestion.food),
      amount: fromGrams(suggestion.grams, unitSystem),
      householdMeasure: DietPortionsPresenter.toHouseholdMeasureHttp(suggestion.householdMeasure, unitSystem),
      reason: suggestion.reason,
      resultingStatus: suggestion.resultingStatus,
      isFromHistory: suggestion.isFromHistory,
    }
  }

  private static toPlannedFoodHttp(
    plannedFood: PlannedDietMealFood,
    unitSystem: UnitSystem,
  ): PlannedMealFoodHttpOutput {
    return {
      food: DietPortionsPresenter.toFoodSummaryHttp(plannedFood.food),
      amount: fromGrams(plannedFood.grams, unitSystem),
      isLocked: plannedFood.isLocked,
      householdMeasure: DietPortionsPresenter.toHouseholdMeasureHttp(plannedFood.householdMeasure, unitSystem),
      nutrients: PlannerNutritionPresenter.toNutrientsHttp(plannedFood.nutrients),
      conflictingTags: plannedFood.conflictingTags,
    }
  }

  private static toFoodSummaryHttp(food: PlannerFood): PlannedFoodSummaryHttpOutput {
    return {
      id: food.id,
      name: food.name,
      category: food.category,
      nutriScore: food.nutriScore,
    }
  }

  private static toHouseholdMeasureHttp(
    measure: HouseholdMeasure | null,
    unitSystem: UnitSystem,
  ): HouseholdMeasureHttpOutput | null {
    return (
      measure && {
        unit: measure.unit,
        quantity: measure.quantity,
        amountPerUnit: fromGrams(measure.gramsPerUnit, unitSystem),
      }
    )
  }
}
