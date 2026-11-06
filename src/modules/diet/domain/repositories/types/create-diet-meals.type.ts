import { DietMealInput } from "./diet-meal.type"

export interface CreateDietMealsInput {
  userId: string
  dietId: string
  meals: DietMealInput[]
}
