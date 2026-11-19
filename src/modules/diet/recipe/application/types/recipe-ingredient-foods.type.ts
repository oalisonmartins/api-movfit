import { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"

export interface BuildRecipeIngredientFoodsInput {
  language: string
  ingredientFoods: CreateDietMealFoodInput[]
}
