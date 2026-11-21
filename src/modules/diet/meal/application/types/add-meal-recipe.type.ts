import { CreateDietMealRecipeInput } from "src/modules/diet/application/types/create-diet.type"
import { Meal } from "../../domain/entities/meal.entity"

/**
 * Mesmo formato da receita enviada na criação da dieta:
 * - `recipeId`, para vincular uma receita já salva do usuário;
 * - `name` + `ingredientFoods`, para montar uma receita nova na hora, dentro da refeição.
 */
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
