import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeNotFoundError } from "../errors/recipe-not-found.error"
import type { ArchiveRecipeInput } from "../types/archive-recipe.type"

@Injectable()
export class ArchiveRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ recipeId }: ArchiveRecipeInput): Promise<void> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(language, userId, recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    if (recipe.archivedAt !== null) {
      return
    }

    await this.recipeRepository.archive(userId, recipe.id)
  }
}
