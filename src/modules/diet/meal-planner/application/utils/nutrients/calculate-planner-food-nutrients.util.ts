import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { fromNutrientVector } from "./from-nutrient-vector.util"
import { getNutrientsPerGram } from "./get-nutrients-per-gram.util"

export const calculatePlannerFoodNutrients = (food: PlannerFood, grams: number): PlannerNutrients =>
  fromNutrientVector(getNutrientsPerGram(food).map(perGram => perGram * grams))
