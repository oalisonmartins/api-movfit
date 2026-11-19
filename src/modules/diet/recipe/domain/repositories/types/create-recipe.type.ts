export interface CreateRecipeInput {
  name: string
  description?: string
  coverImageUrl?: string
  category?: string
  ingredientFoods: {
    foodId: string
    amountInGrams: number
    calories: number
    proteinsInGrams: number
    carbohydratesInGrams: number
    fatsInGrams: number
    fibersInGrams: number | null
    addedSugarsInGrams: number | null
    totalSugarsInGrams: number | null
  }[]
}
