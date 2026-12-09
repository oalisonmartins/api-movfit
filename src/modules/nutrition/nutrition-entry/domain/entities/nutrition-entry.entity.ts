export interface NutritionEntry {
  id: string
  userId: string
  dietId: string | null
  totalSugarsInGrams: number | null
  amountInGrams: number
  consumedAt: Date
  calories: number
  proteinsInGrams: number | null
  carbohydratesInGrams: number | null
  fatsInGrams: number | null
  fibersInGrams: number | null
  addedSugarsInGrams: number | null
  foodId: string
  mealId: string | null
}

export interface NutritionEntryWithFood extends NutritionEntry {
  food: { name: Record<string, string | string[]> }
}
