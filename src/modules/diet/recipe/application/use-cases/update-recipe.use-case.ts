import { Injectable } from "@nestjs/common"
import { calculateMealTotalMacros } from "src/modules/diet/application/utils/calculate-meal-total-macros.util"
import { subtractTotalMacros } from "src/modules/diet/application/utils/subtract-total-macros.util"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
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
    private readonly imageStorage: ImageStorage,
  ) {}

  async execute({ recipeId, ...input }: UpdateRecipeInput): Promise<Recipe> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(language, userId, recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    assertUploadedImageBelongsToUser({
      imageUrl: input.coverImageUrl,
      userId,
      imageStorage: this.imageStorage,
      currentImageUrl: recipe.coverImageUrl,
    })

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

    const updatedRecipe = await this.recipeRepository.update(language, userId, recipe.id, {
      ...input,
      ingredientFoods,
      dietsTotalMacrosIncrement,
    })

    return updatedRecipe
  }
}
