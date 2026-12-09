import { DuplicatedFoodIntoMealError } from "../../../application/errors/duplicated-food-into-meal.error"
import { MealTimeConflictError } from "../../../application/errors/meal-time-conflict.error"
import type { DietMealDraftInput } from "../../../application/types/create-diet.type"
import { assertExclusiveMealRecipeSource } from "../../../application/validators/assert-exclusive-meal-recipe-source.validator"
import { assertUniqueMealNames } from "../../../application/validators/assert-unique-meal-names.validator"
import { assertUniqueMealRecipes } from "../../../application/validators/assert-unique-meal-recipes.validator"
import { assertUniqueRecipeIngredientFoods } from "../../../application/validators/assert-unique-recipe-ingredient-foods.validator"

/**
 * Mesmas regras de estrutura da criação de dieta (horários únicos, sem alimento repetido na refeição, receitas
 * válidas), exceto a de refeição vazia: no planejamento, uma refeição vazia recebe sugestões.
 */
export const assertValidMealDrafts = (meals: readonly DietMealDraftInput[]): void => {
  const scheduledTimes = meals.map(meal => meal.scheduledTimeInSeconds)

  if (new Set(scheduledTimes).size !== scheduledTimes.length) throw new MealTimeConflictError()

  assertUniqueMealNames(meals)

  for (const meal of meals) {
    const foodIds = meal.foods.map(food => food.foodId)

    if (new Set(foodIds).size !== foodIds.length) throw new DuplicatedFoodIntoMealError()

    const recipes = meal.recipes ?? []

    assertExclusiveMealRecipeSource(recipes)
    assertUniqueMealRecipes(recipes)

    for (const recipe of recipes) {
      assertUniqueRecipeIngredientFoods(recipe.ingredientFoods ?? [])
    }
  }
}
