import { Injectable } from "@nestjs/common"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeIngredientFoodsService } from "../services/recipe-ingredient-foods.service"
import type { CreateRecipeInput, CreateRecipeOutput } from "../types/create-recipe.type"

@Injectable()
export class CreateRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
    private readonly recipeIngredientFoods: RecipeIngredientFoodsService,
    private readonly imageStorage: ImageStorage,
  ) {}

  async execute({ ingredientFoods, ...input }: CreateRecipeInput): Promise<CreateRecipeOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()
    const unitSystem = this.requestContext.getUnitSystem()

    assertUploadedImageBelongsToUser({ imageUrl: input.coverImageUrl, userId, imageStorage: this.imageStorage })

    const builtIngredientFoods = await this.recipeIngredientFoods.build({ language, unitSystem, ingredientFoods })

    const recipe = await this.recipeRepository.create(language, userId, {
      ...input,
      ingredientFoods: builtIngredientFoods,
    })

    return { recipe, unitSystem }
  }
}
