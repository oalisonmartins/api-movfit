import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { DietHttpOutput } from "../presenters/diet-details.presenter"

export class DietHttpDto implements DietHttpOutput {
  id!: string
  name!: string | null
  goal!: Goal
  isActive!: boolean
  macroTargetId!: string
  totalCalories!: number
  totalProteinsInGrams!: number
  totalCarbohydratesInGrams!: number
  totalFatsInGrams!: number
  totalFibersInGrams!: number
  totalAddedSugarsInGrams!: number
  totalSugarsInGrams!: number
  createdAt!: Date
  updatedAt!: Date
}
