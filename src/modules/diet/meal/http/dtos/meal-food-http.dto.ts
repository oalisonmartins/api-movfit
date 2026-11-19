export class MealFoodHttpDto {
  foodId: string
  name: string
  /** Quantidade em g (METRIC) ou oz (IMPERIAL); os macros seguem sempre em gramas. */
  amount: number
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number | null
  addedSugarsInGrams: number | null
  totalSugarsInGrams: number | null
}
