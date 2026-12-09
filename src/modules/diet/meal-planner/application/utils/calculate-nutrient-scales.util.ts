import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { PLANNER_NUTRIENT_KEYS } from "./planner-nutrients.constant"

export const NUTRIENT_SCALE_FLOORS: readonly number[] = [50, 5, 5, 3, 2]

export const calculateNutrientScales = (target: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map((key, index) => Math.max(Math.abs(target[key]), NUTRIENT_SCALE_FLOORS[index]))
