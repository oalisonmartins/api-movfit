import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"

const BASE_WEIGHTS = [3, 3, 1, 1, 0.3] as const

export const resolveNutrientWeights = (goal: Goal, dietType: DietType): number[] => {
  const weights: number[] = [...BASE_WEIGHTS]

  if (goal === "LOSE_FAT" || goal === "RECOMPOSITION") weights[1] = 4
  if (goal === "GAIN_MUSCLE") weights[0] = 3.5
  if (dietType === "KETO" || dietType === "LOW_CARB") weights[2] = 3

  return weights
}
