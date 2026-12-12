import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Page } from "src/shared/types/page.type"
import type { Recipe } from "../../domain/entities/recipe.entity"
import { type RecipeHttpOutput, RecipePresenter } from "./recipe.presenter"

interface RecipesPresenterInput {
  recipes: Recipe[]
  pagination: Page<Recipe>["pagination"]
  unitSystem: UnitSystem
}

export interface RecipesHttpResponse {
  unitSystem: UnitSystem
  pagination: Page<Recipe>["pagination"]
  recipes: RecipeHttpOutput[]
}

export class RecipesPresenter {
  static toHttp({ recipes, pagination, unitSystem }: RecipesPresenterInput): RecipesHttpResponse {
    return {
      unitSystem,
      pagination,
      recipes: recipes.map(recipe => RecipePresenter.toHttp({ recipe, unitSystem }).recipe),
    }
  }
}
