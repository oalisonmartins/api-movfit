import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { resolvePagination } from "src/shared/utils/resolve-pagination.util"
import { toPage } from "src/shared/utils/to-page.util"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import type { GetRecipesInput, GetRecipesOutput } from "../types/get-recipes.type"

@Injectable()
export class GetRecipesUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ isArchived, ...page }: GetRecipesInput): Promise<GetRecipesOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()
    const unitSystem = this.requestContext.getUnitSystem()
    const pagination = resolvePagination(page)

    const foundRecipes = await this.recipeRepository.findMany({
      language,
      userId,
      isArchived: isArchived ?? false,
      page: { limit: pagination.limit + 1, offset: pagination.offset },
    })

    const { items: recipes, pagination: recipesPagination } = toPage(foundRecipes, pagination)

    return { recipes, pagination: recipesPagination, unitSystem }
  }
}
