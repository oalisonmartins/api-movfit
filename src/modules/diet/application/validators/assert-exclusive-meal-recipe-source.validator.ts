import { InvalidMealRecipeError } from "../errors/invalid-meal-recipe.error"
import type { CreateDietMealRecipeInput } from "../types/create-diet.type"

/**
 * Cada receita da refeição deve referenciar uma receita existente (`recipeId`)
 * ou descrever uma receita nova (`name` + `ingredientFoods`), nunca ambos.
 */
export const assertExclusiveMealRecipeSource = (recipes: CreateDietMealRecipeInput[]): void => {
  for (const recipe of recipes) {
    const hasExistingRecipeReference = Boolean(recipe.recipeId)
    const hasNewRecipeData = Boolean(recipe.name) || Boolean(recipe.ingredientFoods)

    if (hasExistingRecipeReference === hasNewRecipeData) {
      throw new InvalidMealRecipeError()
    }

    if (hasNewRecipeData && (!recipe.name || !recipe.ingredientFoods?.length)) {
      throw new InvalidMealRecipeError()
    }
  }
}
