export interface MealFoodInput {
  foodId: string
  amountInGrams: number
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number | null
  totalSugarsInGrams: number | null
  addedSugarsInGrams: number | null
}
