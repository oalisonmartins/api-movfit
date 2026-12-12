import type { CreateDietMealFoodInput } from "src/modules/diet/application/types/create-diet.type"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

export interface BuildRecipeIngredientFoodsInput {
  language: string
  unitSystem: UnitSystem
  ingredientFoods: CreateDietMealFoodInput[]
}
