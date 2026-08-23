import { FoodSource } from "../enums/food-source.enum"

export class Food {
  id: string
  barcode: string | null
  source: FoodSource
  name: string
  coverImageUrl: string | null
  brand: string | null
  caloriesPer100g: number
  proteinsPer100g: number | null
  carbohydratesPer100g: number | null
  fatsPer100g: number | null
  fibersPer100g: number | null
  addedSugarsPer100g: number | null
  totalSugarsPer100g: number | null
  nutriScore: string | null
  createdAt: Date
  updatedAt: Date
}
