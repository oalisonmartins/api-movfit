import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"

export const calculateCalorieShare = (food: PlannerFood, gramsPer100g: number, kcalPerGram: number) =>
  food.caloriesPer100g > 0 ? (gramsPer100g * kcalPerGram) / food.caloriesPer100g : 0
