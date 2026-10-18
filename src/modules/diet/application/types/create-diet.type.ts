import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { DietHttpOutput } from "../../http/presenters/diet.presenter"

export interface CreateDietRepositoryInput {
  userId: string
  macroTargetId: string
  goal: Goal
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbsInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}

export interface CreateDietInput {
  name?: string
  goal: Goal
  meals: {
    name: string
    scheduledTimeInSeconds: number
    foods: {
      foodId: string
      amountInGrams: number
    }[]
  }[]
}

export interface CreateDietOutput {
  diet: DietHttpOutput
}
