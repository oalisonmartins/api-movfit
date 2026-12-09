export class RecipeFood {
  foodId!: string
  name!: string
  amountInGrams!: number
  calories!: number
  proteinsInGrams!: number
  carbohydratesInGrams!: number
  fatsInGrams!: number
  fibersInGrams!: number | null
  totalSugarsInGrams!: number | null
  addedSugarsInGrams!: number | null
  createdAt!: Date
  updatedAt!: Date
}
