import { DietTotalMacrosInput } from "src/modules/diet/domain/repositories/types/diet-total-macros.type"

export interface DeleteMealRecipeRepositoryInput {
  userId: string
  mealId: string
  recipeId: string
  dietTotalMacrosIncrement: DietTotalMacrosInput
}
