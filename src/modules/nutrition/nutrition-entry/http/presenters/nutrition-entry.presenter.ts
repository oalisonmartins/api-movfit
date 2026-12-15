import { Injectable } from "@nestjs/common"
import { FoodHttpResponse } from "src/modules/food/http/presenters/food.presenter"
import { NutritionEntry } from "../../domain/entities/nutrition-entry.entity"

interface NutritionEntryHttpRequest {
  nutritionEntry: NutritionEntry
  nutritionEntryFood: FoodHttpResponse
}

export type NutritionEntryHttpOutput = ReturnType<typeof NutritionEntryPresenter.toHttp>

@Injectable()
export class NutritionEntryPresenter {
  static toHttp({ nutritionEntry, nutritionEntryFood }: NutritionEntryHttpRequest) {
    return {
      id: nutritionEntry.id,
      date: nutritionEntry.consumedAt,
      macros: {
        calories: nutritionEntry.calories,
        carbohydratesInGrams: nutritionEntry.carbohydratesInGrams,
        fatsInGrams: nutritionEntry.fatsInGrams,
        proteinsInGrams: nutritionEntry.proteinsInGrams,
        fibersInGrams: nutritionEntry.fibersInGrams,
        addedSugarsInGrams: nutritionEntry.addedSugarsInGrams,
        totalSugarsInGrams: nutritionEntry.totalSugarsInGrams,
      },
      food: {
        name: nutritionEntryFood.food.name,
        barcode: nutritionEntryFood.food.barcode,
        coverImageUrl: nutritionEntryFood.food.coverImageUrl,
        macros: nutritionEntryFood.food.macros,
      },
    }
  }
}
