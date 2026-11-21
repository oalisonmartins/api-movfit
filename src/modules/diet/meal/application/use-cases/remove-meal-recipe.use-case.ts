import { Injectable } from "@nestjs/common"
import { EmptyMealError } from "src/modules/diet/application/errors/empty-meal.error"
import { calculateMealTotalMacros } from "src/modules/diet/application/utils/calculate-meal-total-macros.util"
import { subtractTotalMacros } from "src/modules/diet/application/utils/subtract-total-macros.util"
import { RecipeRepository } from "src/modules/diet/recipe/domain/repositories/recipe.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MealRepository } from "../../domain/repositories/meal.repository"
import { MealNotFoundError } from "../errors/meal-not-found.error"
import { MealRecipeNotFoundError } from "../errors/meal-recipe-not-found.error"
import { RemoveMealRecipeInput } from "../types/remove-meal-recipe.type"

@Injectable()
export class RemoveMealRecipeUseCase {
  constructor(
    private readonly mealRepository: MealRepository,
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: RemoveMealRecipeInput): Promise<void> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const meal = await this.mealRepository.findDetailedById({ language, userId, mealId: input.mealId })

    if (meal === null) {
      throw new MealNotFoundError()
    }

    const isRecipeInMeal = meal.recipes.some(mealRecipe => mealRecipe.recipeId === input.recipeId)

    if (!isRecipeInMeal) {
      throw new MealRecipeNotFoundError()
    }

    const isLastMealItem = !meal.foods.length && meal.recipes.length === 1

    if (isLastMealItem) {
      throw new EmptyMealError()
    }

    const recipe = await this.recipeRepository.findOne(language, userId, input.recipeId)

    if (recipe === null) {
      throw new MealRecipeNotFoundError()
    }

    await this.mealRepository.removeRecipe({
      userId,
      mealId: meal.id,
      recipeId: recipe.id,
      dietTotalMacrosIncrement: subtractTotalMacros(
        calculateMealTotalMacros([]),
        calculateMealTotalMacros(recipe.ingredientFoods),
      ),
    })
  }
}
