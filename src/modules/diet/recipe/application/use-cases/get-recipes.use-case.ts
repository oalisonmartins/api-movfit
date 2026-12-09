import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { Page } from "src/shared/types/page.type"
import { resolvePagination } from "src/shared/utils/resolve-pagination.util"
import { toPage } from "src/shared/utils/to-page.util"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { GetRecipesInput } from "../types/get-recipes.type"

@Injectable()
export class GetRecipesUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetRecipesInput): Promise<Page<Recipe>> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()
    const pagination = resolvePagination(input)

    const recipes = await this.recipeRepository.findMany({
      language,
      userId,
      isArchived: input.isArchived ?? false,
      page: { limit: pagination.limit + 1, offset: pagination.offset },
    })

    return toPage(recipes, pagination)
  }
}
