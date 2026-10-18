import { Goal } from "src/modules/profile/domain/enums/goal.enum"
import { DietHttpOutput } from "../presenters/diet.presenter"

class DietMacros {
  totalCalories: number
  totalProteinsInGrams: number
  totalCarbohydratesInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number
  totalAddedSugarsInGrams: number
  totalSugarsInGrams: number
}

export class DietDto implements DietHttpOutput {
  id: string
  name: string | null
  goal: Goal
  isActive: boolean
  macros: DietMacros
}
