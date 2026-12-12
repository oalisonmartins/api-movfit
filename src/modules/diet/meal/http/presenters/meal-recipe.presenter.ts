import type { MealRecipe } from "../../domain/entities/meal-recipe.entity"

interface MealRecipePresenterInput {
  mealRecipe: MealRecipe
}

export interface MealRecipeHttpResponse {
  mealRecipe: {
    recipeId: string
    name: string
  }
}

export class MealRecipePresenter {
  static toHttp({ mealRecipe }: MealRecipePresenterInput): MealRecipeHttpResponse {
    return {
      mealRecipe: {
        recipeId: mealRecipe.recipeId,
        name: mealRecipe.name,
      },
    }
  }
}
