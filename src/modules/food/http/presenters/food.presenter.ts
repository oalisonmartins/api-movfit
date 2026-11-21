import { Food } from "../../domain/entities/food.entity"

interface FoodPresenterHttpInput {
  food: Food
}

export type FoodHttpOutput = ReturnType<typeof FoodPresenter.toHttp>

export class FoodPresenter {
  static toHttp({ food }: FoodPresenterHttpInput) {
    return {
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
    }
  }
}
