import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { MealMacroKey } from "../../domain/enums/meal-macro-key.enum"
import type { NutrientEvaluation } from "./nutrient-evaluation.type"

export interface MealStatus {
  isOnTarget: boolean
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
  issue: MealIssue | null
  guidance: MealGuidance | null
}
