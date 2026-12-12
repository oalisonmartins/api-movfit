import { NUTRIENT_SCALE_FLOORS } from "../../constants/nutrient-scale-floors.constant"
import { PLANNER_NUTRIENT_KEYS } from "../../constants/planner-nutrients.constant"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"

export const calculateNutrientScales = (target: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map((key, index) => Math.max(Math.abs(target[key]), NUTRIENT_SCALE_FLOORS[index]))
