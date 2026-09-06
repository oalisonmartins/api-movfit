import { Injectable } from "@nestjs/common"
import { NutritionEntry } from "../../domain/entities/nutrition-entry.entity"

interface NutritionEntriesHttpRequest {
  nutritionEntries: NutritionEntry[]
}

export type NutritionEntriesHttpOutput = ReturnType<typeof NutritionEntriesPresenter.toHttp>

@Injectable()
export class NutritionEntriesPresenter {
  static toHttp({ nutritionEntries }: NutritionEntriesHttpRequest) {
    return nutritionEntries.map(nutritionEntry => ({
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
    }))
  }
}
