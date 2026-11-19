import { RecipeGetPayload as PrismaRecipeGetPayload } from "generated/prisma/models"
import { Recipe } from "../../domain/entities/recipe.entity"
import { INGREDIENT_FOODS_INCLUDE } from "./constants"

export type RawPrismaRecipe = PrismaRecipeGetPayload<{
  include: typeof INGREDIENT_FOODS_INCLUDE
}>

export class RecipeMapper {
  static toDomain(rawRecipe: RawPrismaRecipe): Recipe {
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
}
