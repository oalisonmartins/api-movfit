import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"

export interface NutrientEvaluation {
  target: number
  total: number
  remaining: number
  status: NutrientStatus
  progress: number
}

export interface EvaluateNutrientInput {
  target: number
  total: number
  deviation: number
  tolerance: number
}
