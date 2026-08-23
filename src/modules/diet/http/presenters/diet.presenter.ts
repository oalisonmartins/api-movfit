import { Diet } from "../../domain/entities/diet.entity"

interface DietPresenterToHttpInput {
  diet: Diet
}

export type DietHttpOutput = ReturnType<typeof DietPresenter.toHttp>

export class DietPresenter {
  static toHttp({ diet }: DietPresenterToHttpInput) {
    return {
      id: diet.id,
      name: diet.name,
      goal: diet.goal,
      isActive: diet.isActive,
      macros: {
        totalCalories: diet.totalCalories,
        totalProteinsInGrams: diet.totalProteinsInGrams,
        totalCarbohydratesInGrams: diet.totalCarbohydratesInGrams,
        totalFatsInGrams: diet.totalFatsInGrams,
        totalFibersInGrams: diet.totalFibersInGrams,
        totalAddedSugarsInGrams: diet.totalAddedSugarsInGrams,
        totalSugarsInGrams: diet.totalSugarsInGrams,
      },
    }
  }
}
