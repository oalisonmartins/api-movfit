import { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"

export interface CreateRecipeInput {
  name: string
  description?: string
  coverImageUrl?: string
  category?: string
  ingredientFoods: CreateDietMealFoodInput[]
}
