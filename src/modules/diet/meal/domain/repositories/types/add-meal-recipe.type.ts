import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"
import { MealRecipeInput } from "src/modules/diet/domain/repositories/types/meal-recipe.type"

export type AddMealRecipeSource = { recipeId: string } | { newRecipe: MealRecipeInput }

export interface AddMealRecipeRepositoryInput {
  userId: string
  mealId: string
  source: AddMealRecipeSource
  dietTotalMacrosIncrement: DietTotalMacrosInput
}
