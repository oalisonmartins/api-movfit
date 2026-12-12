import type { PlannerNutrients } from "../types/planner-nutrients.type"

export const PLANNER_NUTRIENT_KEYS = [
  "calories",
  "proteinsInGrams",
  "carbohydratesInGrams",
  "fatsInGrams",
  "fibersInGrams",
] as const satisfies ReadonlyArray<keyof PlannerNutrients>

export const MINIMUM_ONLY_NUTRIENTS: readonly boolean[] = PLANNER_NUTRIENT_KEYS.map(key => key === "fibersInGrams")

export const ZERO_NUTRIENTS: PlannerNutrients = {
  calories: 0,
  proteinsInGrams: 0,
  carbohydratesInGrams: 0,
  fatsInGrams: 0,
  fibersInGrams: 0,
}
