import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"

export const MEAL_MACRO_KEYS = ["proteinsInGrams", "carbohydratesInGrams", "fatsInGrams"] as const

export type MealMacroKey = (typeof MEAL_MACRO_KEYS)[number]

export interface NutrientEvaluation {
  target: number
  total: number
  remaining: number
  status: NutrientStatus
  progress: number
}

export interface MealStatus {
  isOnTarget: boolean
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
  issue: MealIssue | null
  guidance: MealGuidance | null
}

export interface DayStatus {
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
}
