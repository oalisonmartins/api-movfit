import { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"

export interface UpdateRecipeInput {
  recipeId: string
  name?: string
  description?: string | null
  coverImageUrl?: string | null
  category?: string | null
  ingredientFoods?: CreateDietMealFoodInput[]
}
