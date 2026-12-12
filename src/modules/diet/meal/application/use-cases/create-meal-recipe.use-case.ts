import { Injectable } from "@nestjs/common"
import { DuplicatedRecipeIntoMealError } from "src/modules/diet/application/errors/duplicated-recipe-into-meal.error"
import { InvalidMealRecipeError } from "src/modules/diet/application/errors/invalid-meal-recipe.error"
import { calculateMealTotalMacros } from "src/modules/diet/application/utils/calculate-meal-total-macros.util"
import { assertExclusiveMealRecipeSource } from "src/modules/diet/application/validators/assert-exclusive-meal-recipe-source.validator"
import { ArchivedRecipeError } from "src/modules/diet/recipe/application/errors/archived-recipe.error"
import { RecipeNotFoundError } from "src/modules/diet/recipe/application/errors/recipe-not-found.error"
import { RecipeIngredientFoodsService } from "src/modules/diet/recipe/application/services/recipe-ingredient-foods.service"
import { RecipeRepository } from "src/modules/diet/recipe/domain/repositories/recipe.repository"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { MealRecipe } from "../../domain/entities/meal-recipe.entity"
import { MealRepository } from "../../domain/repositories/meal.repository"
import { MealNotFoundError } from "../errors/meal-not-found.error"
import type {
  CreateMealRecipeInput,
  CreateMealRecipeOutput,
  CreateNewMealRecipeInput,
  CreateSavedMealRecipeInput,
} from "../types/create-meal-recipe.type"

@Injectable()
export class CreateMealRecipeUseCase {
  constructor(
    private readonly mealRepository: MealRepository,
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
    private readonly recipeIngredientFoods: RecipeIngredientFoodsService,
    private readonly imageStorage: ImageStorage,
  ) {}

  async execute({ mealId, ...recipe }: CreateMealRecipeInput): Promise<CreateMealRecipeOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const meal = await this.mealRepository.findDetailedById({ language, userId, mealId })

    if (meal === null) {
      throw new MealNotFoundError()
    }

    assertExclusiveMealRecipeSource([recipe])

    if (recipe.recipeId) {
      const mealRecipe = await this.createSavedRecipe({ language, userId, meal, recipeId: recipe.recipeId })
      return { mealRecipe }
    }

    const mealRecipe = await this.createNewRecipe({ userId, language, meal, recipe })
    return { mealRecipe }
  }

  private async createSavedRecipe({
    language,
    userId,
    meal,
    recipeId,
  }: CreateSavedMealRecipeInput): Promise<MealRecipe> {
    const isRecipeAlreadyInMeal = meal.recipes.some(mealRecipe => mealRecipe.recipeId === recipeId)

    if (isRecipeAlreadyInMeal) {
      throw new DuplicatedRecipeIntoMealError()
    }

    const savedRecipe = await this.recipeRepository.findOne(language, userId, recipeId)

    if (savedRecipe === null) {
      throw new RecipeNotFoundError()
    }

    if (savedRecipe.archivedAt !== null) {
      throw new ArchivedRecipeError()
    }

    return this.mealRepository.createRecipe({
      userId,
      mealId: meal.id,
      source: { recipeId: savedRecipe.id },
      dietTotalMacrosIncrement: calculateMealTotalMacros(savedRecipe.ingredientFoods),
    })
  }

  private async createNewRecipe({ userId, language, meal, recipe }: CreateNewMealRecipeInput): Promise<MealRecipe> {
    if (!recipe.name || !recipe.ingredientFoods) {
      throw new InvalidMealRecipeError()
    }

    assertUploadedImageBelongsToUser({ imageUrl: recipe.coverImageUrl, userId, imageStorage: this.imageStorage })

    const ingredientFoods = await this.recipeIngredientFoods.build({
      language,
      unitSystem: this.requestContext.getUnitSystem(),
      ingredientFoods: recipe.ingredientFoods,
    })

    return this.mealRepository.createRecipe({
      userId,
      mealId: meal.id,
      source: {
        newRecipe: {
          name: recipe.name,
          description: recipe.description ?? null,
          coverImageUrl: recipe.coverImageUrl ?? null,
          category: recipe.category ?? null,
          ingredientFoods,
        },
      },
      dietTotalMacrosIncrement: calculateMealTotalMacros(ingredientFoods),
    })
  }
}
