import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import { Recipe } from "../../domain/entities/recipe.entity"

export type RecipeHttpOutput = ReturnType<typeof RecipePresenter.toHttp>

export class RecipePresenter {
  static toHttp(recipe: Recipe, unitSystem: UnitSystem) {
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
        name: ingredientFood.name,
        amount: fromGrams(ingredientFood.amountInGrams, unitSystem),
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
