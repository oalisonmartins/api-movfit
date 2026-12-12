import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import type { Recipe } from "../../domain/entities/recipe.entity"
import type { RecipeFood } from "../../domain/entities/recipe-food.entity"

interface RecipePresenterInput {
  recipe: Recipe
  unitSystem: UnitSystem
}

export interface RecipeFoodHttpOutput {
  foodId: string
  name: string
  amount: number
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number | null
  addedSugarsInGrams: number | null
  totalSugarsInGrams: number | null
}

export interface RecipeHttpOutput {
  id: string
  name: string
  description: string | null
  coverImageUrl: string | null
  category: string | null
  archivedAt: Date | null
  createdAt: Date
  ingredientFoods: RecipeFoodHttpOutput[]
}

export interface RecipeHttpResponse {
  unitSystem: UnitSystem
  recipe: RecipeHttpOutput
}

export class RecipePresenter {
  static toHttp({ recipe, unitSystem }: RecipePresenterInput): RecipeHttpResponse {
    return {
      unitSystem,
      recipe: {
        id: recipe.id,
        name: recipe.name,
        description: recipe.description,
        coverImageUrl: recipe.coverImageUrl,
        category: recipe.category,
        archivedAt: recipe.archivedAt,
        createdAt: recipe.createdAt,
        ingredientFoods: recipe.ingredientFoods.map(ingredientFood =>
          RecipePresenter.toIngredientFoodHttp(ingredientFood, unitSystem),
        ),
      },
    }
  }

  private static toIngredientFoodHttp(ingredientFood: RecipeFood, unitSystem: UnitSystem): RecipeFoodHttpOutput {
    return {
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
    }
  }
}
