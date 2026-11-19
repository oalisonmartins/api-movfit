import { Recipe } from "../../domain/entities/recipe.entity"

export type RecipeHttpOutput = ReturnType<typeof RecipePresenter.toHttp>

export class RecipePresenter {
  static toHttp(recipe: Recipe) {
    return {
      id: recipe.id,
      name: recipe.name,
      description: recipe.description,
      coverImageUrl: recipe.coverImageUrl,
      category: recipe.category,
      archivedAt: recipe.archivedAt,
      createdAt: recipe.createdAt,
      ingredientFoods: recipe.ingredientFoods.map(ingredientFood => ({
        foodId: ingredientFood.foodId,
        amountInGrams: ingredientFood.amountInGrams,
        calories: ingredientFood.calories,
        proteinsInGrams: ingredientFood.proteinsInGrams,
        carbohydratesInGrams: ingredientFood.carbohydratesInGrams,
        fatsInGrams: ingredientFood.fatsInGrams,
        fibersInGrams: ingredientFood.fibersInGrams,
        addedSugarsInGrams: ingredientFood.addedSugarsInGrams,
        totalSugarsInGrams: ingredientFood.totalSugarsInGrams,
      })),
    }
  }
}
