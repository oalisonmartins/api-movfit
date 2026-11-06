import { MealFoodInput } from "./meal-food.type"
import { MealRecipeInput } from "./meal-recipe.type"

export interface DietMealInput {
  name: string
  scheduledTimeInSeconds: number
  existingRecipeIds: string[]
  foods: MealFoodInput[]
  newRecipes: MealRecipeInput[]
}
