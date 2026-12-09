import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { PLANNER_NUTRIENT_KEYS } from "./planner-nutrients.constant"

export const toNutrientVector = (nutrients: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map(key => nutrients[key])
