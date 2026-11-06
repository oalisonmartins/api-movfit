import { DuplicatedRecipeIntoMealError } from "../errors/duplicated-recipe-into-meal.error"
import type { CreateDietMealRecipeInput } from "../types/create-diet.type"

export const assertUniqueMealRecipes = (recipes: CreateDietMealRecipeInput[]): void => {
  const existingRecipeIds = recipes
    .map(recipe => recipe.recipeId)
    .filter((recipeId): recipeId is string => Boolean(recipeId))

  if (new Set(existingRecipeIds).size !== existingRecipeIds.length) {
    throw new DuplicatedRecipeIntoMealError()
  }

  const newRecipeNames = recipes
    .map(recipe => recipe.name?.trim().toLowerCase())
    .filter((name): name is string => Boolean(name))

  if (new Set(newRecipeNames).size !== newRecipeNames.length) {
    throw new DuplicatedRecipeIntoMealError()
  }
}
