import {
  MealGetPayload as PrismaMealGetPayload,
  MealRecipeGetPayload as PrismaMealRecipeGetPayload,
} from "generated/prisma/models"
import { Meal } from "../../domain/entities/meal.entity"
import { MealRecipe } from "../../domain/entities/meal-recipe.entity"
import { MEAL_INCLUDE, MEAL_RECIPE_INCLUDE } from "./constants"

export type RawPrismaMeal = PrismaMealGetPayload<{
  include: typeof MEAL_INCLUDE
}>

export type RawPrismaMealRecipe = PrismaMealRecipeGetPayload<{
  include: typeof MEAL_RECIPE_INCLUDE
}>

export class MealMapper {
  static toDomain(rawMeal: RawPrismaMeal, language: string): Meal {
    return {
      id: rawMeal.id,
      name: rawMeal.name,
      scheduledTimeInSeconds: rawMeal.scheduledTimeInSeconds,
      createdAt: rawMeal.createdAt,
      updatedAt: rawMeal.updatedAt,
      foods: rawMeal.foods.map(mealFood => ({
        foodId: mealFood.foodId,
        name: MealMapper.resolveFoodName(mealFood.food.name, language),
        amountInGrams: mealFood.amountInGrams,
        calories: mealFood.calories,
        proteinsInGrams: mealFood.proteinsInGrams,
        carbohydratesInGrams: mealFood.carbohydratesInGrams,
        fatsInGrams: mealFood.fatsInGrams,
        fibersInGrams: mealFood.fibersInGrams,
        totalSugarsInGrams: mealFood.totalSugarsInGrams,
        addedSugarsInGrams: mealFood.addedSugarsInGrams,
        createdAt: mealFood.createdAt,
        updatedAt: mealFood.updatedAt,
      })),
      recipes: rawMeal.recipes.map(MealMapper.toMealRecipeDomain),
      nutritionEntries: rawMeal.nutritionEntries.map(nutritionEntry => ({
        id: nutritionEntry.id,
        userId: nutritionEntry.userId,
        dietId: nutritionEntry.dietId,
        foodId: nutritionEntry.foodId,
        consumedAt: nutritionEntry.consumedAt,
        amountInGrams: nutritionEntry.amountInGrams,
        calories: nutritionEntry.calories,
        proteinsInGrams: nutritionEntry.proteinsInGrams,
        carbohydratesInGrams: nutritionEntry.carbohydratesInGrams,
        fatsInGrams: nutritionEntry.fatsInGrams,
        fibersInGrams: nutritionEntry.fibersInGrams,
        addedSugarsInGrams: nutritionEntry.addedSugarsInGrams,
        totalSugarsInGrams: nutritionEntry.totalSugarsInGrams,
      })),
    }
  }

  static toMealRecipeDomain(rawMealRecipe: RawPrismaMealRecipe): MealRecipe {
    return {
      recipeId: rawMealRecipe.recipeId,
      name: rawMealRecipe.recipe.name,
      createdAt: rawMealRecipe.createdAt,
      updatedAt: rawMealRecipe.updatedAt,
    }
  }

  /** `Food.name` é um JSON por idioma, cujo valor pode ser string ou lista de sinônimos. */
  private static resolveFoodName(name: unknown, language: string): string {
    const namesByLanguage = (name ?? {}) as Record<string, string | string[] | undefined>
    const rawValue = namesByLanguage[language]
    const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

    return resolvedName ?? ""
  }
}
