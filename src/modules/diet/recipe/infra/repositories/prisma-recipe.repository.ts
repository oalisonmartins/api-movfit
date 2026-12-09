import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { DietMapper } from "src/modules/diet/infra/mappers/diet.mapper"
import { Recipe } from "../../domain/entities/recipe.entity"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { CreateRecipeInput } from "../../domain/repositories/types/create-recipe.type"
import { FindRecipesRepositoryInput } from "../../domain/repositories/types/find-recipes.type"
import { FindRecipesByIdsRepositoryInput } from "../../domain/repositories/types/find-recipes-by-ids.type"
import { UpdateRecipeInput } from "../../domain/repositories/types/update-recipe.type"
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

  async create(language: string, userId: string, input: CreateRecipeInput): Promise<Recipe> {
    return await this.db.$transaction(async tx => {
      const createdRecipe = await tx.recipe.create({
        data: {
          userId,
          name: input.name,
          description: input.description,
          coverImageUrl: input.coverImageUrl,
          category: input.category,
        },
      })

      for (const recipeFood of input.ingredientFoods) {
        await tx.recipeFood.create({
          data: {
            recipeId: createdRecipe.id,
            ...recipeFood,
          },
        })
      }

      const recipe = await tx.recipe.findUniqueOrThrow({
        where: {
          id: createdRecipe.id,
          userId,
        },
        include: INGREDIENT_FOODS_INCLUDE,
      })

      return RecipeMapper.toDomain(recipe, language)
    })
  }

  async findOne(language: string, userId: string, recipeId: string): Promise<Recipe | null> {
    const recipe = await this.db.recipe.findFirst({
      where: {
        id: recipeId,
        userId,
      },
      include: INGREDIENT_FOODS_INCLUDE,
    })

    return recipe ? RecipeMapper.toDomain(recipe, language) : null
  }

  async findMany({ language, userId, isArchived, page }: FindRecipesRepositoryInput): Promise<Recipe[]> {
    const recipes = await this.db.recipe.findMany({
      where: {
        userId,
        archivedAt: isArchived ? { not: null } : null,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...(page && { take: page.limit, skip: page.offset }),
      include: INGREDIENT_FOODS_INCLUDE,
    })

    return recipes.map(recipe => RecipeMapper.toDomain(recipe, language))
  }

  async findManyByIds({ language, userId, recipeIds }: FindRecipesByIdsRepositoryInput): Promise<Recipe[]> {
    const recipes = await this.db.recipe.findMany({
      where: {
        userId,
        id: { in: recipeIds },
      },
      include: INGREDIENT_FOODS_INCLUDE,
    })

    return recipes.map(recipe => RecipeMapper.toDomain(recipe, language))
  }

  async update(language: string, userId: string, recipeId: string, input: UpdateRecipeInput): Promise<Recipe> {
    return await this.db.$transaction(async tx => {
      await tx.recipe.update({
        where: {
          id: recipeId,
          userId,
        },
        data: {
          name: input.name,
          description: input.description,
          coverImageUrl: input.coverImageUrl,
          category: input.category,
        },
      })

      if (input.ingredientFoods) {
        await tx.recipeFood.deleteMany({
          where: {
            recipeId,
          },
        })

        await tx.recipeFood.createMany({
          data: input.ingredientFoods.map(recipeFood => ({
            recipeId,
            ...recipeFood,
          })),
        })
      }

      if (input.dietsTotalMacrosIncrement) {
        // Uma mesma dieta pode usar a receita em mais de uma refeição: o incremento é aplicado por refeição.
        const mealRecipes = await tx.mealRecipe.findMany({
          where: {
            recipeId,
          },
          select: {
            meal: {
              select: { dietId: true },
            },
          },
        })

        for (const { meal } of mealRecipes) {
          await tx.diet.update({
            where: {
              id: meal.dietId,
              userId,
            },
            data: DietMapper.toTotalMacrosIncrement(input.dietsTotalMacrosIncrement),
          })
        }
      }

      const recipe = await tx.recipe.findUniqueOrThrow({
        where: {
          id: recipeId,
          userId,
        },
        include: INGREDIENT_FOODS_INCLUDE,
      })

      return RecipeMapper.toDomain(recipe, language)
    })
  }

  async archive(userId: string, recipeId: string): Promise<void> {
    await this.db.recipe.updateMany({
      where: {
        id: recipeId,
        userId,
        archivedAt: null,
      },
      data: {
        archivedAt: new Date(),
      },
    })
  }

  async unarchive(userId: string, recipeId: string): Promise<void> {
    await this.db.recipe.update({
      where: {
        id: recipeId,
        userId,
      },
      data: {
        archivedAt: null,
      },
    })
  }

  async delete(userId: string, recipeId: string): Promise<void> {
    await this.db.recipe.delete({
      where: {
        id: recipeId,
        userId,
      },
    })
  }

  async isUsedInMeals(userId: string, recipeId: string): Promise<boolean> {
    const mealRecipe = await this.db.mealRecipe.findFirst({
      where: {
        recipeId,
        recipe: { userId },
      },
      select: { recipeId: true },
    })

    return mealRecipe !== null
  }
}
