import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeNotFoundError } from "../errors/recipe-not-found.error"
import type { GetRecipeInput, GetRecipeOutput } from "../types/get-recipe.type"

@Injectable()
export class GetRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ recipeId }: GetRecipeInput): Promise<GetRecipeOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(language, userId, recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    const unitSystem = this.requestContext.getUnitSystem()

    return { recipe, unitSystem }
  }
}
