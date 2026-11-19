import { MealRecipe } from "../../domain/entities/meal-recipe.entity"

export type MealRecipeHttpOutput = ReturnType<typeof MealRecipePresenter.toHttp>

export class MealRecipePresenter {
  static toHttp(mealRecipe: MealRecipe) {
    return {
      recipeId: mealRecipe.recipeId,
      name: mealRecipe.name,
    }
  }
}
