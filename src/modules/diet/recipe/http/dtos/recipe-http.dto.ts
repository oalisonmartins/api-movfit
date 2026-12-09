import { RecipeHttpOutput } from "../presenters/recipe.presenter"
import { RecipeFoodHttpDto } from "./recipe-food-http.dto"

export class RecipeHttpDto implements RecipeHttpOutput {
  id!: string
  name!: string
  description!: string | null
  coverImageUrl!: string | null
  category!: string | null
  archivedAt!: Date | null
  createdAt!: Date
  ingredientFoods!: RecipeFoodHttpDto[]
}
