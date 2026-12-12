import { PLANNER_NUTRIENT_KEYS, ZERO_NUTRIENTS } from "../../constants/planner-nutrients.constant"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { fromNutrientVector } from "./from-nutrient-vector.util"

export const sumNutrients = (items: readonly PlannerNutrients[]): PlannerNutrients =>
  items.reduce(
    (sum, item) => fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => sum[key] + item[key])),
    ZERO_NUTRIENTS,
  )
