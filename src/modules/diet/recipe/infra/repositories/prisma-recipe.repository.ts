import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { FindRecipesByIdsRepositoryInput } from "../../domain/repositories/types/find-recipes-by-ids.type"
import { INGREDIENT_FOODS_INCLUDE } from "../mappers/constants"
import { RecipeMapper } from "../mappers/recipe.mapper"

@Injectable()
export class PrismaRecipeRepository extends BaseRepository implements RecipeRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findManyByIds(input: FindRecipesByIdsRepositoryInput): Promise<Recipe[]> {
    const recipes = await this.db.recipe.findMany({
      where: {
        userId: input.userId,
        id: { in: input.recipeIds },
      },
      include: INGREDIENT_FOODS_INCLUDE,
    })

    return recipes.map(RecipeMapper.toDomain)
  }
}
