import { MealFood } from "../../entities/meal-food.entity"

export interface CreateMealInput {
  userId: string
  dietId: string
  name: string
  scheduledTimeInSeconds: number
  foods: Omit<MealFood, "id" | "mealId">[]
}
