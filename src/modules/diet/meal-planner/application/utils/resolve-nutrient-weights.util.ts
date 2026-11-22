import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"

/** Pesos na ordem calorias, proteína, carboidrato, gordura e fibra. */
const BASE_WEIGHTS = [3, 3, 1, 1, 0.3] as const

/**
 * Prioridades do otimizador conforme o objetivo: para perder gordura ou recompor, a proteína pesa mais (preserva massa
 * magra em déficit); para ganhar massa, as calorias pesam mais (o superávit é o que sustenta o ganho). Em dietas com
 * teto de carboidrato, passar do teto custa caro.
 */
export const resolveNutrientWeights = (goal: Goal, dietType: DietType): number[] => {
  const weights: number[] = [...BASE_WEIGHTS]

  if (goal === "LOSE_FAT" || goal === "RECOMPOSITION") weights[1] = 4
  if (goal === "GAIN_MUSCLE") weights[0] = 3.5
  if (dietType === "KETO" || dietType === "LOW_CARB") weights[2] = 3

  return weights
}
