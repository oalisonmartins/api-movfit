import { NutritionEntryHttpOutput } from "../../http/presenters/nutrition-entry.presenter"

export interface AddNutritionEntryInput {
  consumedAt: Date
  amountConsumedInGrams: number
  foodId: string
  dietId?: string
  mealId?: string
}

export interface AddNutritionEntryOutput {
  nutritionEntry: NutritionEntryHttpOutput
}
