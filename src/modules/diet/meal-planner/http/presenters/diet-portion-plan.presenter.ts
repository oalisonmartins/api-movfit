import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import { roundToDecimals } from "src/shared/utils/round-to-decimals.util"
import type { FoodSuggestion } from "../../application/types/food-suggestion.type"
import type { MealFit } from "../../application/types/meal-portion-plan.type"
import type { DayStatus, MealStatus, NutrientEvaluation } from "../../application/types/meal-status.type"
import type { PlannedDietMeal, PlannedDietMealFood } from "../../application/types/plan-diet.type"
import type { PlanDietPortionsOutput } from "../../application/types/plan-diet-portions.type"
import type { PlannerNutrients } from "../../application/types/planner-nutrients.type"
import type { HouseholdMeasure } from "../../application/utils/list-household-portion-options.util"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"

export type DietPortionPlanHttpOutput = ReturnType<typeof DietPortionPlanPresenter.toHttp>

const toNutrientsHttp = (nutrients: PlannerNutrients) => ({
  calories: roundToDecimals({ value: nutrients.calories, decimals: 0 }),
  proteinsInGrams: roundToDecimals({ value: nutrients.proteinsInGrams, decimals: 1 }),
  carbohydratesInGrams: roundToDecimals({ value: nutrients.carbohydratesInGrams, decimals: 1 }),
  fatsInGrams: roundToDecimals({ value: nutrients.fatsInGrams, decimals: 1 }),
  fibersInGrams: roundToDecimals({ value: nutrients.fibersInGrams, decimals: 1 }),
})

const toFitHttp = (fit: MealFit) => ({
  status: fit.status,
  /** Desvio em relação à meta, em fração (0,1 = 10% acima). */
  deviation: {
    calories: roundToDecimals({ value: fit.deviation.calories, decimals: 3 }),
    proteinsInGrams: roundToDecimals({ value: fit.deviation.proteinsInGrams, decimals: 3 }),
    carbohydratesInGrams: roundToDecimals({ value: fit.deviation.carbohydratesInGrams, decimals: 3 }),
    fatsInGrams: roundToDecimals({ value: fit.deviation.fatsInGrams, decimals: 3 }),
    fibersInGrams: roundToDecimals({ value: fit.deviation.fibersInGrams, decimals: 3 }),
  },
})

/** Calorias sem casas decimais; gramas com uma, como nos totais. */
const toNutrientEvaluationHttp = (evaluation: NutrientEvaluation, decimals: number) => ({
  target: roundToDecimals({ value: evaluation.target, decimals }),
  total: roundToDecimals({ value: evaluation.total, decimals }),
  remaining: roundToDecimals({ value: evaluation.remaining, decimals }),
  status: evaluation.status,
  progress: roundToDecimals({ value: evaluation.progress, decimals: 3 }),
})

const toMacroEvaluationsHttp = (macros: MealStatus["macros"]) => ({
  proteinsInGrams: toNutrientEvaluationHttp(macros.proteinsInGrams, 1),
  carbohydratesInGrams: toNutrientEvaluationHttp(macros.carbohydratesInGrams, 1),
  fatsInGrams: toNutrientEvaluationHttp(macros.fatsInGrams, 1),
})

const toMealStatusHttp = (status: MealStatus) => ({
  isOnTarget: status.isOnTarget,
  calories: toNutrientEvaluationHttp(status.calories, 0),
  macros: toMacroEvaluationsHttp(status.macros),
  issue: status.issue,
  guidance: status.guidance,
})

const toDayStatusHttp = (status: DayStatus) => ({
  calories: toNutrientEvaluationHttp(status.calories, 0),
  macros: toMacroEvaluationsHttp(status.macros),
})

const toHouseholdMeasureHttp = (measure: HouseholdMeasure | null, unitSystem: UnitSystem) =>
  measure && {
    unit: measure.unit,
    quantity: measure.quantity,
    amountPerUnit: fromGrams(measure.gramsPerUnit, unitSystem),
  }

const toFoodSummaryHttp = (food: PlannerFood) => ({
  id: food.id,
  name: food.name,
  category: food.category,
  nutriScore: food.nutriScore,
})

const toPlannedFoodHttp = (plannedFood: PlannedDietMealFood, unitSystem: UnitSystem) => ({
  food: toFoodSummaryHttp(plannedFood.food),
  amount: fromGrams(plannedFood.grams, unitSystem),
  isLocked: plannedFood.isLocked,
  householdMeasure: toHouseholdMeasureHttp(plannedFood.householdMeasure, unitSystem),
  nutrients: toNutrientsHttp(plannedFood.nutrients),
  conflictingTags: plannedFood.conflictingTags,
})

const toSuggestionHttp = (suggestion: FoodSuggestion, unitSystem: UnitSystem) => ({
  food: toFoodSummaryHttp(suggestion.food),
  amount: fromGrams(suggestion.grams, unitSystem),
  householdMeasure: toHouseholdMeasureHttp(suggestion.householdMeasure, unitSystem),
  reason: suggestion.reason,
  resultingStatus: suggestion.resultingStatus,
  isFromHistory: suggestion.isFromHistory,
})

const toMealHttp = (meal: PlannedDietMeal, unitSystem: UnitSystem) => ({
  name: meal.name,
  scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
  kind: meal.kind,
  target: toNutrientsHttp(meal.target),
  totals: toNutrientsHttp(meal.totals),
  fit: toFitHttp(meal.fit),
  hints: meal.hints,
  status: toMealStatusHttp(meal.status),
  foods: meal.foods.map(food => toPlannedFoodHttp(food, unitSystem)),
  recipesNutrients: toNutrientsHttp(meal.recipesNutrients),
  suggestions: meal.suggestions.map(suggestion => toSuggestionHttp(suggestion, unitSystem)),
})

export class DietPortionPlanPresenter {
  static toHttp(plan: PlanDietPortionsOutput) {
    return {
      unitSystem: plan.unitSystem,
      dailyTarget: toNutrientsHttp(plan.dailyTarget),
      totals: toNutrientsHttp(plan.totals),
      fit: toFitHttp(plan.fit),
      status: toDayStatusHttp(plan.status),
      meals: plan.meals.map(meal => toMealHttp(meal, plan.unitSystem)),
      unrecognizedLabels: plan.unrecognizedLabels,
    }
  }
}
