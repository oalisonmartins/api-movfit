import { RecipeGetPayload as PrismaRecipeGetPayload } from "generated/prisma/models"
import { Recipe } from "../../domain/entities/recipe.entity"
import { INGREDIENT_FOODS_INCLUDE } from "./recipe-include.constant"

export type RawPrismaRecipe = PrismaRecipeGetPayload<{
  include: typeof INGREDIENT_FOODS_INCLUDE
}>

export class RecipeMapper {
  static toDomain(rawRecipe: RawPrismaRecipe, language: string): Recipe {
    return {
      id: rawRecipe.id,
      userId: rawRecipe.userId,
      name: rawRecipe.name,
      description: rawRecipe.description,
      coverImageUrl: rawRecipe.coverImageUrl,
      category: rawRecipe.category,
      archivedAt: rawRecipe.archivedAt,
      createdAt: rawRecipe.createdAt,
      updatedAt: rawRecipe.updatedAt,
      ingredientFoods: rawRecipe.ingredientFoods.map(ingredientFood => ({
        foodId: ingredientFood.foodId,
        name: RecipeMapper.resolveFoodName(ingredientFood.food.name, language),
        amountInGrams: ingredientFood.amountInGrams,
        calories: ingredientFood.calories,
        proteinsInGrams: ingredientFood.proteinsInGrams,
        carbohydratesInGrams: ingredientFood.carbohydratesInGrams,
        fatsInGrams: ingredientFood.fatsInGrams,
        fibersInGrams: ingredientFood.fibersInGrams,
        totalSugarsInGrams: ingredientFood.totalSugarsInGrams,
        addedSugarsInGrams: ingredientFood.addedSugarsInGrams,
        createdAt: ingredientFood.createdAt,
        updatedAt: ingredientFood.updatedAt,
      })),
    }
  }

  private static resolveFoodName(name: unknown, language: string): string {
    const namesByLanguage = (name ?? {}) as Record<string, string | string[] | undefined>
    const rawValue = namesByLanguage[language]
    const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

    return resolvedName ?? ""
  }
}
