import { CreateDietMealInput } from "./create-diet.type"

export interface FindExistingRecipesInput {
  userId: string
  meals: CreateDietMealInput[]
}
