import { Injectable } from "@nestjs/common"
import { calculateMealTotalMacros } from "src/modules/diet/application/utils/calculate-meal-total-macros.util"
import { subtractTotalMacros } from "src/modules/diet/application/utils/subtract-total-macros.util"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeNotFoundError } from "../errors/recipe-not-found.error"
import { RecipeIngredientFoodsService } from "../services/recipe-ingredient-foods.service"
import { UpdateRecipeInput } from "../types/update-recipe.type"

@Injectable()
export class UpdateRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
    private readonly recipeIngredientFoods: RecipeIngredientFoodsService,
  ) {}

  async execute({ recipeId, ...input }: UpdateRecipeInput): Promise<Recipe> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(userId, recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    const ingredientFoods = input.ingredientFoods
      ? await this.recipeIngredientFoods.build({
          language,
          unitSystem: this.requestContext.getUnitSystem(),
          ingredientFoods: input.ingredientFoods,
        })
      : undefined

    // As refeições referenciam a receita (não uma cópia dela), então os totais persistidos das
    // dietas que a usam precisam acompanhar a mudança dos ingredientes.
    const dietsTotalMacrosIncrement = ingredientFoods
      ? subtractTotalMacros(calculateMealTotalMacros(ingredientFoods), calculateMealTotalMacros(recipe.ingredientFoods))
      : undefined

    const updatedRecipe = await this.recipeRepository.update(userId, recipe.id, {
      ...input,
      ingredientFoods,
      dietsTotalMacrosIncrement,
    })

    return updatedRecipe
  }
}
