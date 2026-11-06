import { MealFoodInput } from "./meal-food.type"

export interface MealRecipeInput {
  name: string
  description: string | null
  coverImageUrl: string | null
  category: string | null
  ingredientFoods: MealFoodInput[]
}
