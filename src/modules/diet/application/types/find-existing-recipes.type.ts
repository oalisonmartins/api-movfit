import { CreateDietMealInput } from "./create-diet.type"

export interface FindExistingRecipesInput {
  language: string
  userId: string
  meals: CreateDietMealInput[]
}
