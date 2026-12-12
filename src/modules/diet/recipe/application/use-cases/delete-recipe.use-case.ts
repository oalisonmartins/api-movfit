import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeInUseError } from "../errors/recipe-in-use.error"
import { RecipeNotFoundError } from "../errors/recipe-not-found.error"
import type { DeleteRecipeInput } from "../types/delete-recipe.type"

@Injectable()
export class DeleteRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ recipeId }: DeleteRecipeInput): Promise<void> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipe = await this.recipeRepository.findOne(language, userId, recipeId)

    if (recipe === null) {
      throw new RecipeNotFoundError()
    }

    const isUsedInMeals = await this.recipeRepository.isUsedInMeals(userId, recipe.id)

    if (isUsedInMeals) {
      throw new RecipeInUseError()
    }

    await this.recipeRepository.delete(userId, recipe.id)
  }
}
