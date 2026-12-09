import { NutritionEntryHttpOutput } from "../presenters/nutrition-entry.presenter"

export class NutritionEntryDto implements NutritionEntryHttpOutput {
  id!: string
  date!: Date
  macros!: {
    calories: number
    carbohydratesInGrams: number | null
    fatsInGrams: number | null
    proteinsInGrams: number | null
    fibersInGrams: number | null
    addedSugarsInGrams: number | null
    totalSugarsInGrams: number | null
  }
  food!: {
    name: string
    barcode: string
    coverImageUrl: string
    macros: {
      caloriesPer100g: number
      proteinsPer100g: number
      carbsPer100g: number
      fatsPer100g: number
      fibersPer100g: number | null
      addedSugarsPer100g: number | null
      totalSugarsPer100g: number | null
    }
  }
}
