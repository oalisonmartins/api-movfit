import { Meal } from "../entities/meal.entity"
import { MealRecipe } from "../entities/meal-recipe.entity"
import { MealSummary } from "../entities/meal-summary.entity"
import { CreateMealRecipeRepositoryInput } from "./types/create-meal-recipe.type"
import { DeleteMealRecipeRepositoryInput } from "./types/delete-meal-recipe.type"
import { FindDetailedMealInput } from "./types/find-detailed-meal.type"
import { FindMealByIdInput } from "./types/find-meal-by-id.type"
import { FindMealsByDietIdInput } from "./types/find-meals-by-diet-id.type"
import { FindOneMealInput } from "./types/find-one-meal.type"

export abstract class MealRepository {
  abstract findOne(input: FindOneMealInput): Promise<MealSummary | null>
  abstract findById(input: FindMealByIdInput): Promise<MealSummary | null>
  abstract findDetailedById(input: FindDetailedMealInput): Promise<Meal | null>
  abstract findManyByDietId(input: FindMealsByDietIdInput): Promise<Meal[]>
  abstract createRecipe(input: CreateMealRecipeRepositoryInput): Promise<MealRecipe>
  abstract deleteRecipe(input: DeleteMealRecipeRepositoryInput): Promise<void>
}
