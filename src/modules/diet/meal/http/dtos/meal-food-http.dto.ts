export class MealFoodHttpDto {
  foodId!: string
  name!: string
  amount!: number
  calories!: number
  proteinsInGrams!: number
  carbohydratesInGrams!: number
  fatsInGrams!: number
  fibersInGrams!: number | null
  addedSugarsInGrams!: number | null
  totalSugarsInGrams!: number | null
}
