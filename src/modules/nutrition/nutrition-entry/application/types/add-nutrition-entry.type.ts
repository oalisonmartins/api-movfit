import { NutritionEntryHttpOutput } from "../../http/presenters/nutrition-entry.presenter"

export interface AddNutritionEntryInput {
  consumedAt: Date
  amountConsumed: number
  foodId: string
  dietId?: string
  mealId?: string
}

export interface AddNutritionEntryOutput {
  nutritionEntry: NutritionEntryHttpOutput
}
