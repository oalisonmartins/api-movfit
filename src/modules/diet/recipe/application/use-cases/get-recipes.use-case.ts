import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { GetRecipesInput } from "../types/get-recipes.type"

@Injectable()
export class GetRecipesUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetRecipesInput): Promise<Recipe[]> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage()

    const recipes = await this.recipeRepository.findMany({
      language,
      userId,
      isArchived: input.isArchived ?? false,
    })

    return recipes
  }
}
