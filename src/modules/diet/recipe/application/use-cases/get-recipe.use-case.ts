import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeNotFoundError } from "../errors/recipe-not-found.error"
import { GetRecipeInput } from "../types/get-recipe.type"

@Injectable()
export class GetRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetRecipeInput): Promise<Recipe> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(language, userId, input.recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    return recipe
  }
}
