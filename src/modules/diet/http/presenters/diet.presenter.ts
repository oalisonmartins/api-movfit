import { Diet } from "../../domain/entities/diet.entity"

type Input = {
  diet: Diet
}

export type HttpOutput = ReturnType<typeof DietPresenter.toHttp>

export class DietPresenter {
  static toHttp({ diet }: Input) {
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
    }
  }
}
