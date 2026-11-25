import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"

export const MEAL_MACRO_KEYS = ["proteinsInGrams", "carbohydratesInGrams", "fatsInGrams"] as const

export type MealMacroKey = (typeof MEAL_MACRO_KEYS)[number]

export interface NutrientEvaluation {
  target: number
  total: number
  /** Quanto falta (positivo) ou passou (negativo). */
  remaining: number
  status: NutrientStatus
  /** Quanto da meta já foi atingido, de 0 a 1. */
  progress: number
}

export interface MealStatus {
  /** A refeição está na meta (status `ON_TARGET` ou nada relevante a apontar). */
  isOnTarget: boolean
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
  /** Principal problema fora as calorias; `null` quando não há. */
  issue: MealIssue | null
  /** Orientação da refeição; `null` quando ela está na meta. */
  guidance: MealGuidance | null
}

export interface DayStatus {
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
}
