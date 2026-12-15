import { Food } from "../../domain/entities/food.entity"
import { FoodSource } from "../../domain/enums/food-source.enum"

interface FoodPresenterInput {
  food: Food
}

export interface FoodHttpResponse {
  food: {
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
  }
}

export class FoodPresenter {
  static toHttp({ food }: FoodPresenterInput): FoodHttpResponse {
    return {
      food: {
        id: food.id,
        name: food.name,
        barcode: food.barcode,
        brand: food.brand,
        source: food.source,
        coverImageUrl: food.coverImageUrl,
        nutriScore: food.nutriScore,
        macros: {
          caloriesPer100g: food.caloriesPer100g,
          proteinsPer100g: food.proteinsPer100g,
          carbsPer100g: food.carbohydratesPer100g,
          fatsPer100g: food.fatsPer100g,
          fibersPer100g: food.fibersPer100g,
          addedSugarsPer100g: food.addedSugarsPer100g,
          totalSugarsPer100g: food.totalSugarsPer100g,
        },
      },
    }
  }
}
