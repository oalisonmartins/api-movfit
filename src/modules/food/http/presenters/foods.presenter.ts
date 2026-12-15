import { Food } from "../../domain/entities/food.entity"
import { FoodSource } from "../../domain/enums/food-source.enum"
import { FoodPresenter } from "./food.presenter"

interface FoodsPresenterInput {
  foods: Food[]
}

export interface FoodsHttpResponse {
  foods: Array<{
    id: string
    name: string
    barcode: string | null
    brand: string | null
    source: FoodSource
    coverImageUrl: string | null
    nutriScore: string | null
    macros: {
      caloriesPer100g: number
      proteinsPer100g: number
      carbsPer100g: number
      fatsPer100g: number
      fibersPer100g: number | null
      addedSugarsPer100g: number | null
      totalSugarsPer100g: number | null
    }
  }>
}

export class FoodsPresenter {
  static toHttp({ foods }: FoodsPresenterInput): FoodsHttpResponse {
    return {
      foods: foods.map(food => FoodPresenter.toHttp({ food }).food),
    }
  }
}
