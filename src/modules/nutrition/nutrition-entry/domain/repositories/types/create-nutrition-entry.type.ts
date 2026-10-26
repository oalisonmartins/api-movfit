import { FoodHttpOutput } from "src/modules/food/http/presenters/food.presenter"
import { NutritionEntry } from "../../entities/nutrition-entry.entity"

export interface CreateNutritionEntryInput {
  userId: string
  language: string
  consumedAt: Date
  logDate: Date
  amountConsumedInGrams: number
  foodId: string
  dietId: string
  mealId: string
  calories: number
  carbohydratesInGrams: number | null
  proteinsInGrams: number | null
  fatsInGrams: number | null
  fibersInGrams: number | null
  addedSugarsInGrams: number | null
  totalSugarsInGrams: number | null
}

export interface CreateNutritionEntryOutput extends NutritionEntry {
  food: FoodHttpOutput
}
