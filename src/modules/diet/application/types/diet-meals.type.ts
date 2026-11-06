import { CreateDietMealInput } from "./create-diet.type"

export interface BuildDietMealsInput {
  userId: string
  language: string
  meals: CreateDietMealInput[]
}
