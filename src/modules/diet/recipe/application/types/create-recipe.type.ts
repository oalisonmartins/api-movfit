import type { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { Recipe } from "../../domain/entities/recipe.entity"

export interface CreateRecipeInput {
  name: string
  description?: string
  coverImageUrl?: string
  category?: string
  ingredientFoods: CreateDietMealFoodInput[]
}

export interface CreateRecipeOutput {
  recipe: Recipe
  unitSystem: UnitSystem
}
