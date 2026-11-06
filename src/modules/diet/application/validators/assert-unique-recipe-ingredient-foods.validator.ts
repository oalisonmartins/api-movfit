import { DuplicatedFoodIntoRecipeError } from "../errors/duplicated-food-into-recipe.error"
import type { CreateDietMealFoodInput } from "../types/create-diet.type"

export const assertUniqueRecipeIngredientFoods = (ingredientFoods: CreateDietMealFoodInput[]): void => {
  const foodIds = new Set(ingredientFoods.map(ingredientFood => ingredientFood.foodId))

  if (foodIds.size !== ingredientFoods.length) {
    throw new DuplicatedFoodIntoRecipeError()
  }
}
