import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"
import { CreateRecipeInput } from "./create-recipe.type"

export interface UpdateRecipeInput {
  name?: string
  description?: string | null
  coverImageUrl?: string | null
  category?: string | null
  ingredientFoods?: CreateRecipeInput["ingredientFoods"]
  dietsTotalMacrosIncrement?: DietTotalMacrosInput
}
