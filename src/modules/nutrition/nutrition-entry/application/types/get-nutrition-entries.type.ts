import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { NutritionEntriesHttpOutput } from "../../http/presenters/nutrition-entries.presenter"

export interface GetNutritionEntriesInput {
  from: Date
  to: Date
}

export interface GetNutritionEntriesOutput {
  unitSystem: UnitSystem
  nutritionEntries: NutritionEntriesHttpOutput
}
