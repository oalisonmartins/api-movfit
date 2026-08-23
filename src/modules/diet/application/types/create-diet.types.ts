import type { DietGoal } from "generated/prisma/enums"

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
  id: string
  goal: DietGoal
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}
