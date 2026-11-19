import { NutritionEntryHttpOutput } from "../../http/presenters/nutrition-entry.presenter"

export interface AddNutritionEntryInput {
  consumedAt: Date
  /** Quantidade em g (METRIC) ou oz (IMPERIAL), conforme o sistema de medidas do usuário. */
  amountConsumed: number
  foodId: string
  dietId?: string
  mealId?: string
}

export interface AddNutritionEntryOutput {
  nutritionEntry: NutritionEntryHttpOutput
}
