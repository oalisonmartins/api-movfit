import { PLANNER_NUTRIENT_KEYS } from "../../constants/planner-nutrients.constant"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { fromNutrientVector } from "./from-nutrient-vector.util"

export const scaleNutrients = (nutrients: PlannerNutrients, factor: number): PlannerNutrients =>
  fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => nutrients[key] * factor))
