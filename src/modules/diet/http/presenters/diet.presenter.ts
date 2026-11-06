import { Diet } from "../../domain/entities/diet.entity"

export type DietHttpOutput = ReturnType<typeof DietPresenter.toHttp>

export class DietPresenter {
  static toHttp(diet: Diet) {
    return {
      id: diet.id,
      name: diet.name,
      goal: diet.goal,
      isActive: diet.isActive,
      macroTargetId: diet.macroTargetId,
      totalCalories: diet.totalCalories,
      totalProteinsInGrams: diet.totalProteinsInGrams,
      totalCarbohydratesInGrams: diet.totalCarbohydratesInGrams,
      totalFatsInGrams: diet.totalFatsInGrams,
      totalFibersInGrams: diet.totalFibersInGrams,
      totalAddedSugarsInGrams: diet.totalAddedSugarsInGrams,
      totalSugarsInGrams: diet.totalSugarsInGrams,
      createdAt: diet.createdAt,
    }
  }
}
