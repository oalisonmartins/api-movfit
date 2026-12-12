import type { NutrientStatus } from "../../../domain/enums/nutrient-status.enum"
import type { EvaluateNutrientInput, NutrientEvaluation } from "../../types/nutrient-evaluation.type"

const resolveStatus = (deviation: number, tolerance: number): NutrientStatus => {
  if (Math.abs(deviation) <= tolerance) return "ON_TARGET"

  return deviation < 0 ? "MISSING" : "EXCEEDED"
}

export const evaluateNutrient = ({
  target,
  total,
  deviation,
  tolerance,
}: EvaluateNutrientInput): NutrientEvaluation => ({
  target,
  total,
  remaining: target - total,
  status: resolveStatus(deviation, tolerance),
  progress: target > 0 ? Math.min(total / target, 1) : 0,
})
