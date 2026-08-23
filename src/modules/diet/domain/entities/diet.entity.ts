import { DietGoal } from "../enums/diet-goal.enum"

export class Diet {
  userId: string
  macroTargetId: string
  id: string
  name: string | null
  isActive: boolean
  goal: DietGoal
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number | null
  totalSugarsInGrams: number | null
  totalAddedSugarsInGrams: number | null
  createdAt: Date
  updatedAt: Date
}
