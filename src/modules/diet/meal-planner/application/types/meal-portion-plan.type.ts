import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { HouseholdMeasure } from "../utils/list-household-portion-options.util"
import type { PlannerNutrients } from "./planner-nutrients.type"

export interface MealPlanFoodInput {
  food: PlannerFood
  lockedGrams: number | null
  currentGrams?: number | null
}

export interface PlanMealPortionsInput {
  target: PlannerNutrients
  foods: MealPlanFoodInput[]
  fixedNutrients: PlannerNutrients
  weights: readonly number[]
}

export interface MealFit {
  status: MealFitStatus
  deviation: PlannerNutrients
}

export interface PlannedMealFood {
  food: PlannerFood
  grams: number
  isLocked: boolean
  householdMeasure: HouseholdMeasure | null
  nutrients: PlannerNutrients
}

export interface PlannedMealPortions {
  foods: PlannedMealFood[]
  totals: PlannerNutrients
  fit: MealFit
  hints: MealPlanHint[]
  error: number
}
