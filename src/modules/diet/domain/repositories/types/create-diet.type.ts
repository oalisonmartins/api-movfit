import type { Goal } from "src/modules/profile/domain/enums/goal.enum"

export interface CreateDietRepositoryInput {
  userId: string
  name?: string
  goal: Goal
  macroTargetId: string
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}
