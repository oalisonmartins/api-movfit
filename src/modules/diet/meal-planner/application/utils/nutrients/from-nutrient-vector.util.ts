import type { PlannerNutrients } from "../../types/planner-nutrients.type"

export const fromNutrientVector = (vector: readonly number[]): PlannerNutrients => ({
  calories: vector[0],
  proteinsInGrams: vector[1],
  carbohydratesInGrams: vector[2],
  fatsInGrams: vector[3],
  fibersInGrams: vector[4],
})
