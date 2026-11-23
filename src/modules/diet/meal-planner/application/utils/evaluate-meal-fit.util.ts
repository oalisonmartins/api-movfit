import type { MealFitStatus } from "../../domain/enums/meal-fit-status.enum"
import type { MealFit } from "../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { fromNutrientVector, PLANNER_NUTRIENT_KEYS } from "./planner-nutrient-vector.util"

/** Menor meta considerada no denominador do desvio, para não exagerar desvios de metas quase nulas. */
export const NUTRIENT_SCALE_FLOORS: readonly number[] = [50, 5, 5, 3, 2]

const FIT_THRESHOLDS: ReadonlyArray<{
  status: MealFitStatus
  maxCalorieDeviation: number
  minProteinDeviation: number
}> = [
  { status: "ON_TARGET", maxCalorieDeviation: 0.07, minProteinDeviation: -0.1 },
  { status: "CLOSE", maxCalorieDeviation: 0.15, minProteinDeviation: -0.2 },
]

export const calculateNutrientScales = (target: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map((key, index) => Math.max(Math.abs(target[key]), NUTRIENT_SCALE_FLOORS[index]))

/**
 * Compara o total com a meta. Calorias e proteína decidem o status: são o que mais pesa no resultado do objetivo;
 * carboidrato e gordura variam mais livremente entre as refeições.
 */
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
