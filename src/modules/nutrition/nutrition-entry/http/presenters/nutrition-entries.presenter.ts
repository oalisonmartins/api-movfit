import { Injectable } from "@nestjs/common"
import { NutritionEntryWithFood } from "../../domain/entities/nutrition-entry.entity"

interface NutritionEntriesHttpRequest {
  nutritionEntries: NutritionEntryWithFood[]
  language: string
}

export type NutritionEntriesHttpOutput = ReturnType<typeof NutritionEntriesPresenter.toHttp>

@Injectable()
export class NutritionEntriesPresenter {
  static toHttp({ nutritionEntries, language }: NutritionEntriesHttpRequest) {
    return nutritionEntries.map(nutritionEntry => ({
      id: nutritionEntry.id,
      date: nutritionEntry.consumedAt,
      dietId: nutritionEntry.dietId,
      mealId: nutritionEntry.mealId,
      amountConsumedInGrams: nutritionEntry.amountInGrams,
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
        id: nutritionEntry.foodId,
        name: NutritionEntriesPresenter.resolveFoodName(nutritionEntry.food.name, language),
      },
    }))
  }

  private static resolveFoodName(name: Record<string, string | string[]>, language: string): string {
    const rawValue = name?.[language] ?? name?.pt ?? name?.en ?? Object.values(name ?? {})[0]
    const resolved = Array.isArray(rawValue) ? rawValue[0] : rawValue
    return resolved ?? ""
  }
}
