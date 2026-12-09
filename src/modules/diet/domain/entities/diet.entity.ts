import { Goal } from "src/modules/profile/domain/enums/goal.enum"

export class Diet {
  userId!: string
  macroTargetId!: string
  id!: string
  name!: string | null
  isActive!: boolean
  goal!: Goal
  totalCalories!: number
  totalProteinsInGrams!: number
  totalCarbohydratesInGrams!: number
  totalFatsInGrams!: number
  totalFibersInGrams!: number
  totalSugarsInGrams!: number
  totalAddedSugarsInGrams!: number
  updatedAt!: Date
  createdAt!: Date
}
