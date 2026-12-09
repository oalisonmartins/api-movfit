import type { CreateNutritionEntryOutput } from "../../domain/repositories/types/create-nutrition-entry.type"

export interface AddNutritionEntryInput {
  consumedAt: Date
  amountConsumed: number
  foodId: string
  dietId?: string
  mealId?: string
}

export interface AddNutritionEntryOutput {
  nutritionEntry: CreateNutritionEntryOutput
}
