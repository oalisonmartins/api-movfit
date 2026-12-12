import { PLANNER_NUTRIENT_KEYS } from "../../constants/planner-nutrients.constant"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { fromNutrientVector } from "./from-nutrient-vector.util"

export const subtractNutrients = (minuend: PlannerNutrients, subtrahend: PlannerNutrients): PlannerNutrients =>
  fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => minuend[key] - subtrahend[key]))
