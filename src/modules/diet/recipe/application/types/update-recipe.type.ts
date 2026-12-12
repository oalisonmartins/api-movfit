import type { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Recipe } from "../../domain/entities/recipe.entity"

export interface UpdateRecipeInput {
  recipeId: string
  name?: string
  description?: string | null
  coverImageUrl?: string | null
  category?: string | null
  ingredientFoods?: CreateDietMealFoodInput[]
}

export interface UpdateRecipeOutput {
  recipe: Recipe
  unitSystem: UnitSystem
}
