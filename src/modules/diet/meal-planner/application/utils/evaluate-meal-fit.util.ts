import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealFit } from "../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { calculateNutrientScales } from "./calculate-nutrient-scales.util"
import { fromNutrientVector } from "./from-nutrient-vector.util"
import { PLANNER_NUTRIENT_KEYS } from "./planner-nutrients.constant"

const FIT_THRESHOLDS: ReadonlyArray<{
  status: MealFitStatus
  maxCalorieDeviation: number
  minProteinDeviation: number
}> = [
  { status: "ON_TARGET", maxCalorieDeviation: 0.07, minProteinDeviation: -0.1 },
  { status: "CLOSE", maxCalorieDeviation: 0.15, minProteinDeviation: -0.2 },
]

export const evaluateMealFit = (totals: PlannerNutrients, target: PlannerNutrients): MealFit => {
  const scales = calculateNutrientScales(target)
  const deviation = fromNutrientVector(
    PLANNER_NUTRIENT_KEYS.map((key, index) => (totals[key] - target[key]) / scales[index]),
  )

  const status =
    FIT_THRESHOLDS.find(
      threshold =>
        Math.abs(deviation.calories) <= threshold.maxCalorieDeviation &&
        deviation.proteinsInGrams >= threshold.minProteinDeviation,
    )?.status ?? "OFF_TARGET"

  return { status, deviation }
}
