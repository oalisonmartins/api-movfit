import type { DailyMacroTarget } from "src/modules/macro-target/application/types/macro-target-service.type"
import type { NutritionLog } from "../../domain/entities/nutrition-log.entity"
import { GetProgressInput } from "./types/get-progress.type"

interface NutritionProgressHttpInput {
  nutritionLog: NutritionLog
  macroTarget: DailyMacroTarget
}

export type NutritionProgressHttpOutput = ReturnType<typeof NutritionProgressPresenter.toHttp>

export class NutritionProgressPresenter {
  static getProgress({ totalConsumed, consumptionTarget }: GetProgressInput): number {
    return Math.min(Math.max(Number(((totalConsumed / consumptionTarget) * 100).toFixed(2)), 0), 100)
  }

  static toHttp({ nutritionLog, macroTarget }: NutritionProgressHttpInput) {
    return [
      {
        key: "calories",
        label: "Calorias",
        unit: "kcal",
        target: macroTarget.calories,
        consumed: nutritionLog.totalCalories,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalCalories,
          consumptionTarget: macroTarget.calories,
        }),
      },
      {
        key: "proteins",
        label: "Proteínas",
        unit: "g",
        target: macroTarget.proteinsInGrams,
        consumed: nutritionLog.totalProteinsInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalProteinsInGrams,
          consumptionTarget: macroTarget.proteinsInGrams,
        }),
      },
      {
        key: "carbohydrates",
        label: "Carboidratos",
        unit: "g",
        target: macroTarget.carbohydratesInGrams,
        consumed: nutritionLog.totalCarbohydratesInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalCarbohydratesInGrams,
          consumptionTarget: macroTarget.carbohydratesInGrams,
        }),
      },
      {
        key: "fats",
        label: "Gorduras",
        unit: "g",
        target: macroTarget.fatsInGrams,
        consumed: nutritionLog.totalFatsInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalFatsInGrams,
          consumptionTarget: macroTarget.fatsInGrams,
        }),
      },
      {
        key: "fibers",
        label: "Fibras",
        unit: "g",
        target: macroTarget.fibersInGrams,
        consumed: nutritionLog.totalFibersInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalFibersInGrams,
          consumptionTarget: macroTarget.fibersInGrams,
        }),
      },
      {
        key: "added_sugars",
        label: "Açúcares adicionados",
        unit: "g",
        target: macroTarget.addedSugarsInGrams,
        consumed: nutritionLog.totalAddedSugarsInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalAddedSugarsInGrams,
          consumptionTarget: macroTarget.addedSugarsInGrams,
        }),
      },
      {
        key: "total_sugars",
        label: "Açúcares totais",
        unit: "g",
        target: macroTarget.totalSugarsInGrams,
        consumed: nutritionLog.totalSugarsInGrams,
        progress: NutritionProgressPresenter.getProgress({
          totalConsumed: nutritionLog.totalSugarsInGrams,
          consumptionTarget: macroTarget.totalSugarsInGrams,
        }),
      },
    ]
  }
}
