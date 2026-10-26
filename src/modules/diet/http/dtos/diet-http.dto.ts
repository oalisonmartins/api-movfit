import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { HttpOutput } from "../presenters/diet.presenter"

export class DietHttpDto implements HttpOutput {
  id: string
  name: string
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
}
