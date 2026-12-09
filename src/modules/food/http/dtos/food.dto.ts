import { FoodSource } from "../../domain/enums/food-source.enum"
import { FoodHttpOutput } from "../presenters/food.presenter"

export class FoodDto implements FoodHttpOutput {
  id!: string
  name!: string
  barcode!: string | null
  brand!: string | null
  coverImageUrl!: string | null
  nutriScore!: string | null
  source!: FoodSource
  macros!: {
    addedSugarsPer100g: number | null
    totalSugarsPer100g: number | null
    proteinsPer100g: number
    caloriesPer100g: number
    carbsPer100g: number
    fatsPer100g: number
    fibersPer100g: number | null
  }
}
