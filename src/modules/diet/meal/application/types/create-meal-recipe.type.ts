import type { CreateDietMealRecipeInput } from "src/modules/diet/application/types/create-diet.type"
import type { Meal } from "../../domain/entities/meal.entity"
import type { MealRecipe } from "../../domain/entities/meal-recipe.entity"

export interface CreateMealRecipeInput extends CreateDietMealRecipeInput {
  mealId: string
}

export interface CreateSavedMealRecipeInput {
  language: string
  userId: string
  meal: Meal
  recipeId: string
}

export interface CreateNewMealRecipeInput {
  userId: string
  language: string
  meal: Meal
  recipe: CreateDietMealRecipeInput
}

export interface CreateMealRecipeOutput {
  mealRecipe: MealRecipe
}
