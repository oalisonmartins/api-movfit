import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"
import { MealRecipeInput } from "src/modules/diet/domain/repositories/types/meal-recipe.type"

export type CreateMealRecipeSource = { recipeId: string } | { newRecipe: MealRecipeInput }

export interface CreateMealRecipeRepositoryInput {
  userId: string
  mealId: string
  source: CreateMealRecipeSource
  dietTotalMacrosIncrement: DietTotalMacrosInput
}
