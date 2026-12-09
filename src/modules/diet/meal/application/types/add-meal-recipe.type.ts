import { CreateDietMealRecipeInput } from "src/modules/diet/application/types/create-diet.type"
import { Meal } from "../../domain/entities/meal.entity"

export interface AddMealRecipeInput extends CreateDietMealRecipeInput {
  mealId: string
}

export interface AddSavedMealRecipeInput {
  language: string
  userId: string
  meal: Meal
  recipeId: string
}

export interface AddNewMealRecipeInput {
  userId: string
  language: string
  meal: Meal
  recipe: CreateDietMealRecipeInput
}
