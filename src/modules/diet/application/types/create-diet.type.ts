import type { DietGoal } from "generated/prisma/enums"
import { DietHttpOutput } from "../../http/presenters/diet.presenter"

export interface CreateDietRepositoryInput {
  userId: string
  macroTargetId: string
  goal: DietGoal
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
  goal: DietGoal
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
