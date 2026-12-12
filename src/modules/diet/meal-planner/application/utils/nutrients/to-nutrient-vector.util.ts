import { PLANNER_NUTRIENT_KEYS } from "../../constants/planner-nutrients.constant"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"

export const toNutrientVector = (nutrients: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map(key => nutrients[key])
