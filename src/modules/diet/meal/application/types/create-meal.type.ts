import type { MealFood } from "../../domain/entities/meal-food.entity"

export interface CreateMealInput {
  userId: string
  dietId: string
  name: string
  scheduledTimeInSeconds: number
  totalCalories: number
  totalCarbohydratesInGrams: number
  totalProteinsInGrams: number
  totalFatsInGrams: number
  totalFibersInGrams: number | null
  totalAddedSugarsInGrams: number | null
  totalSugarsInGrams: number | null
  foods: Omit<MealFood, "id" | "mealId">[]
}
