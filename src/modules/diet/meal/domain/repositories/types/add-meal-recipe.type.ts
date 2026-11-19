import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"
import { MealRecipeInput } from "src/modules/diet/domain/repositories/types/meal-recipe.type"

/** Vincula uma receita já salva (`recipeId`) ou cria uma nova receita junto com o vínculo (`newRecipe`). */
export type AddMealRecipeSource = { recipeId: string } | { newRecipe: MealRecipeInput }

export interface AddMealRecipeRepositoryInput {
  userId: string
  mealId: string
  source: AddMealRecipeSource
  /** Macros da receita, somados aos totais da dieta da refeição. */
  dietTotalMacrosIncrement: DietTotalMacrosInput
}
