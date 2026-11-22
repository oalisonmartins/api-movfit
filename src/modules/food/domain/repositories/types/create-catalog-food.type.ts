import type { FoodSource } from "../../enums/food-source.enum"

export interface CreateCatalogFoodInput {
  language: string
  source: FoodSource
  barcode: string
  names: Record<string, string>
  brand: string | null
  coverImageUrl: string | null
  nutriScore: string | null
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
  servingSizeInGrams: number | null
}
