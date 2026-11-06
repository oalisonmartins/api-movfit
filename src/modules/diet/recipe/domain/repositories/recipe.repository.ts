import { Recipe } from "../entities/recipe.entity"
import { FindRecipesByIdsRepositoryInput } from "./types/find-recipes-by-ids.type"

export abstract class RecipeRepository {
  abstract findManyByIds(input: FindRecipesByIdsRepositoryInput): Promise<Recipe[]>
}
