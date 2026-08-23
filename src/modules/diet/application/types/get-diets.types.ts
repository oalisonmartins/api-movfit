import type { DietGoal } from "generated/prisma/enums"

export interface GetDietsOutput {
  diets: {
    id: string
    goal: DietGoal
    isActive: boolean
    totalCalories: number
    totalProteinsInGrams: number
    totalCarbohydratesInGrams: number
    totalFatsInGrams: number
    totalFibersInGrams: number
    totalAddedSugarsInGrams: number
    totalSugarsInGrams: number
    updatedAt: Date
    createdAt: Date
  }[]
}
