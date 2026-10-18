import { Goal } from "src/modules/profile/domain/enums/goal.enum"

export class Diet {
  userId: string
  macroTargetId: string
  id: string
  name: string | null
  isActive: boolean
  goal: Goal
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

export class DietMealFood {
  foodId: string
  /** Nome multilíngue (JSONB) vindo do Prisma; resolvido no presenter. */
  foodName: Record<string, string | string[]>
  amountInGrams: number
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
}

export class DietMeal {
  id: string
  name: string
  scheduledTimeInSeconds: number
  foods: DietMealFood[]
}

export class DietWithMeals extends Diet {
  meals: DietMeal[]
}
