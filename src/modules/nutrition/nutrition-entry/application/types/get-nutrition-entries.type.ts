import { NutritionEntriesHttpOutput } from "../../http/presenters/nutrition-entries.presenter"

export interface GetNutritionEntriesInput {
  from: Date
  to: Date
}

export interface GetNutritionEntriesOutput {
  nutritionEntries: NutritionEntriesHttpOutput
}
