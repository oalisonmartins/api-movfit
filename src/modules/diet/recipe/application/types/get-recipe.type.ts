import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Recipe } from "../../domain/entities/recipe.entity"

export interface GetRecipeInput {
  recipeId: string
}

export interface GetRecipeOutput {
  recipe: Recipe
  unitSystem: UnitSystem
}
