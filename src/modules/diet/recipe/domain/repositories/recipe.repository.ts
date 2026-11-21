import { Recipe } from "../entities/recipe.entity"
import { CreateRecipeInput } from "./types/create-recipe.type"
import { FindRecipesRepositoryInput } from "./types/find-recipes.type"
import { FindRecipesByIdsRepositoryInput } from "./types/find-recipes-by-ids.type"
import { UpdateRecipeInput } from "./types/update-recipe.type"

export abstract class RecipeRepository {
  abstract create(language: string, userId: string, input: CreateRecipeInput): Promise<Recipe>
  abstract findOne(language: string, userId: string, recipeId: string): Promise<Recipe | null>
  abstract findMany(input: FindRecipesRepositoryInput): Promise<Recipe[]>
  abstract findManyByIds(input: FindRecipesByIdsRepositoryInput): Promise<Recipe[]>
  abstract update(language: string, userId: string, recipeId: string, input: UpdateRecipeInput): Promise<Recipe>
  abstract archive(userId: string, recipeId: string): Promise<void>
  abstract unarchive(userId: string, recipeId: string): Promise<void>
  abstract delete(userId: string, recipeId: string): Promise<void>
  abstract isUsedInMeals(userId: string, recipeId: string): Promise<boolean>
}
