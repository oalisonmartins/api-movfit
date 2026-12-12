import type { MealMacroKey } from "../../domain/enums/meal-macro-key.enum"
import type { NutrientEvaluation } from "./nutrient-evaluation.type"

export interface DayStatus {
  calories: NutrientEvaluation
  macros: Record<MealMacroKey, NutrientEvaluation>
}
