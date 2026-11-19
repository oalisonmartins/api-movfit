import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"
import { CreateRecipeInput } from "./create-recipe.type"

export interface UpdateRecipeInput {
  name?: string
  description?: string | null
  coverImageUrl?: string | null
  category?: string | null
  /** Quando informado, substitui por completo os ingredientes da receita. */
  ingredientFoods?: CreateRecipeInput["ingredientFoods"]
  /**
   * Variação dos macros da receita, aplicada aos totais de cada dieta que a usa em uma refeição
   * (uma vez por refeição). Só existe quando os ingredientes mudam.
   */
  dietsTotalMacrosIncrement?: DietTotalMacrosInput
}
