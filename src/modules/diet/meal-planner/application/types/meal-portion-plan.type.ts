import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { HouseholdMeasure } from "../utils/list-household-portion-options.util"
import type { PlannerNutrients } from "./planner-nutrients.type"

export interface MealPlanFoodInput {
  food: PlannerFood
  /** Quantidade que o usuário definiu e que o planejador não altera; `null` deixa o planejador calcular. */
  lockedGrams: number | null
  /** Quantidade calculada que a pessoa está vendo agora (alimento não travado): o planejador evita mudá-la muito. */
  currentGrams?: number | null
}

export interface PlanMealPortionsInput {
  target: PlannerNutrients
  foods: MealPlanFoodInput[]
  /** Nutrientes que já estão na refeição e não mudam (receitas). */
  fixedNutrients: PlannerNutrients
  /** Peso de cada nutriente, na ordem de `PLANNER_NUTRIENT_KEYS`. */
  weights: readonly number[]
}

export interface MealFit {
  status: MealFitStatus
  /** Desvio relativo em relação à meta (0,1 = 10% acima; −0,1 = 10% abaixo). */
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
  /** Valor do objetivo do otimizador (quanto menor, mais perto da meta). Usado para comparar sugestões. */
  error: number
}
