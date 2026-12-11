import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { Diet } from "../../domain/entities/diet.entity"

interface DietDetailsPresenterInput {
  diet: Diet
}

export interface DietHttpOutput {
  id: string
  name: string | null
  goal: Goal
  isActive: boolean
  macroTargetId: string
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
  createdAt: Date
  updatedAt: Date
}

export interface DietDetailsHttpResponse {
  diet: DietHttpOutput
}

export class DietDetailsPresenter {
  static toHttp({ diet }: DietDetailsPresenterInput): DietDetailsHttpResponse {
    return {
      diet: {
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
        updatedAt: diet.updatedAt,
      },
    }
  }
}
