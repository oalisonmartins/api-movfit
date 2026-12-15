import { FoodSource } from "../../domain/enums/food-source.enum"

export class FoodDto {
  declare id: string
  declare name: string
  declare barcode: string | null
  declare brand: string | null
  declare coverImageUrl: string | null
  declare nutriScore: string | null
  declare source: FoodSource
  declare macros: {
    addedSugarsPer100g: number | null
    totalSugarsPer100g: number | null
    proteinsPer100g: number
    caloriesPer100g: number
    carbsPer100g: number
    fatsPer100g: number
    fibersPer100g: number | null
  }
}
