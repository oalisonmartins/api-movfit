import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"

export const getNutrientsPerGram = (food: PlannerFood): number[] => [
  food.caloriesPer100g / 100,
  food.proteinsPer100g / 100,
  food.carbohydratesPer100g / 100,
  food.fatsPer100g / 100,
  (food.fibersPer100g ?? 0) / 100,
]
