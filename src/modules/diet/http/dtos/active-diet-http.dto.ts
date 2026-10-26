import { Goal } from "src/modules/profile/domain/enums/goal.enum"

export class ActiveDietHttpDto {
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
  meals: {
    id: string
    name: string
    scheduledTimeInSeconds: number
    foods: {
      foodId: string
      name: string
      amountInGrams: number
      calories: number
      proteinsInGrams: number
      carbohydratesInGrams: number
      fatsInGrams: number
    }[]
  }[]
}
