import { Meal } from "../entities/meal.entity"
import { MealRecipe } from "../entities/meal-recipe.entity"
import { MealSummary } from "../entities/meal-summary.entity"
import { AddMealRecipeRepositoryInput } from "./types/add-meal-recipe.type"
import { CreateMealInput } from "./types/create-meal.type"
import { FindDetailedMealInput } from "./types/find-detailed-meal.type"
import { FindMealByIdInput } from "./types/find-meal-by-id.type"
import { FindMealsByDietIdInput } from "./types/find-meals-by-diet-id.type"
import { FindOneMealInput } from "./types/find-one-meal.type"
import { RemoveMealRecipeRepositoryInput } from "./types/remove-meal-recipe.type"

export abstract class MealRepository {
  abstract create(input: CreateMealInput): Promise<MealSummary>
  abstract findOne(input: FindOneMealInput): Promise<MealSummary | null>
  abstract findById(input: FindMealByIdInput): Promise<MealSummary | null>
  abstract findDetailedById(input: FindDetailedMealInput): Promise<Meal | null>
  abstract findManyByDietId(input: FindMealsByDietIdInput): Promise<Meal[]>
  abstract addRecipe(input: AddMealRecipeRepositoryInput): Promise<MealRecipe>
  abstract removeRecipe(input: RemoveMealRecipeRepositoryInput): Promise<void>
}
