import type { RecipeHttpOutput } from "../presenters/recipe.presenter"
import { RecipeFoodDto } from "./recipe-food.dto"

export class RecipeDto implements RecipeHttpOutput {
  id!: string
  name!: string
  description!: string | null
  coverImageUrl!: string | null
  category!: string | null
  archivedAt!: Date | null
  createdAt!: Date
  ingredientFoods!: RecipeFoodDto[]
}
