export interface CreateNutritionEntryInput {
  consumedAt: Date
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
