import { Injectable } from "@nestjs/common"
import { TransactionClient } from "generated/prisma/internal/prismaNamespace"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { CreateDietInput } from "src/modules/diet/domain/repositories/types/create-diet.type"
import { CreateDietMealsInput } from "src/modules/diet/domain/repositories/types/create-diet-meals.type"
import { FindOneDietWhere } from "src/modules/diet/domain/repositories/types/find-one-diet.type"
import { UpdateDietInput } from "src/modules/diet/domain/repositories/types/update-diet.type"
import { UpdateDietPortionsInput } from "src/modules/diet/domain/repositories/types/update-diet-portions.type"
import type { Pagination } from "src/shared/types/page.type"
import { Diet } from "../../domain/entities/diet.entity"
import { DietMapper } from "../mappers/diet.mapper"

@Injectable()
export class PrismaDietRepository extends BaseRepository implements DietRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateDietInput): Promise<Diet> {
    return this.db.$transaction(async tx => {
      await tx.diet.updateMany({
        where: {
          userId: input.userId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      })

      const createdDiet = await tx.diet.create({
        data: {
          macroTargetId: input.macroTargetId,
          userId: input.userId,
          name: input.name,
          totalCalories: input.totalCalories,
          totalProteinsInGrams: input.totalProteinsInGrams,
          totalCarbohydratesInGrams: input.totalCarbohydratesInGrams,
          totalFatsInGrams: input.totalFatsInGrams,
          totalFibersInGrams: input.totalFibersInGrams,
          totalAddedSugarsInGrams: input.totalAddedSugarsInGrams,
          totalSugarsInGrams: input.totalSugarsInGrams,
          goal: input.goal,
          isActive: true,
        },
      })

      await PrismaDietRepository.createMeals(tx, {
        userId: input.userId,
        dietId: createdDiet.id,
        meals: input.meals,
      })

      const diet = await tx.diet.findUniqueOrThrow({
        where: {
          id: createdDiet.id,
          userId: input.userId,
        },
      })

      return DietMapper.toDomain(diet)
    })
  }

  async findOne(userId: string, where: FindOneDietWhere): Promise<Diet | null> {
    const diet = await this.db.diet.findFirst({
      where: {
        userId,
        ...where,
      },
    })

    return diet ? DietMapper.toDomain(diet) : null
  }

  async findMany(userId: string, isActive?: boolean, page?: Pagination): Promise<Diet[]> {
    const diets = await this.db.diet.findMany({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...(page && { take: page.limit, skip: page.offset }),
    })

    return diets.map(DietMapper.toDomain)
  }

  async delete(userId: string, dietId: string): Promise<Diet> {
    const deletedDiet = await this.db.diet.delete({
      where: {
        id: dietId,
        userId,
      },
    })

    return DietMapper.toDomain(deletedDiet)
  }

  async update(userId: string, dietId: string, input: UpdateDietInput): Promise<Diet> {
    return this.db.$transaction(async tx => {
      const updatedDiet = await tx.diet.update({
        where: {
          userId,
          id: dietId,
        },
        data: {
          name: input.name,
          totalCalories: input.totalCalories,
          totalProteinsInGrams: input.totalProteinsInGrams,
          totalCarbohydratesInGrams: input.totalCarbohydratesInGrams,
          totalFatsInGrams: input.totalFatsInGrams,
          totalFibersInGrams: input.totalFibersInGrams,
          totalAddedSugarsInGrams: input.totalAddedSugarsInGrams,
          totalSugarsInGrams: input.totalSugarsInGrams,
        },
      })

      // As refeições (e seus alimentos e vínculos de receita, em cascata) são substituídas por completo.
      // Entradas nutricionais já registradas não são apagadas: `NutritionEntry.meal` é `onDelete: SetNull`,
      // então elas permanecem no histórico, porém sem vínculo com a refeição.
      await tx.meal.deleteMany({
        where: {
          userId,
          dietId,
        },
      })

      await PrismaDietRepository.createMeals(tx, {
        userId,
        dietId,
        meals: input.meals,
      })

      return DietMapper.toDomain(updatedDiet)
    })
  }

  async updatePortions(userId: string, dietId: string, { meals, ...totals }: UpdateDietPortionsInput): Promise<void> {
    await this.db.$transaction(async tx => {
      await tx.diet.update({ where: { userId, id: dietId }, data: totals })

      const storedMeals = await tx.meal.findMany({ where: { userId, dietId }, select: { id: true, name: true } })
      const mealIdsByName = new Map(storedMeals.map(meal => [meal.name, meal.id]))

      for (const meal of meals) {
        const mealId = mealIdsByName.get(meal.name)

        if (mealId === undefined) continue

        for (const { foodId, ...portion } of meal.foods) {
          await tx.mealFood.update({ where: { mealId_foodId: { mealId, foodId } }, data: portion })
        }
      }
    })
  }

  async activate(userId: string, dietId: string): Promise<void> {
    await this.db.$transaction(async tx => {
      await tx.diet.updateMany({
        where: {
          userId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      })

      await tx.diet.update({
        where: {
          userId,
          id: dietId,
        },
        data: {
          isActive: true,
        },
      })
    })
  }

  async deactivate(userId: string, manyActiveDietsIds?: string[]): Promise<void> {
    await this.db.diet.updateMany({
      where: {
        userId,
        isActive: true,
        ...(manyActiveDietsIds?.length ? { id: { in: manyActiveDietsIds } } : {}),
      },
      data: {
        isActive: false,
      },
    })
  }

  private static async createMeals(
    tx: TransactionClient,
    { userId, dietId, meals }: CreateDietMealsInput,
  ): Promise<void> {
    for (const meal of meals) {
      const createdMeal = await tx.meal.create({
        data: {
          userId,
          dietId,
          name: meal.name,
          scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
          foods: {
            create: meal.foods.map(food => ({
              foodId: food.foodId,
              amountInGrams: food.amountInGrams,
              calories: food.calories,
              proteinsInGrams: food.proteinsInGrams,
              carbohydratesInGrams: food.carbohydratesInGrams,
              fatsInGrams: food.fatsInGrams,
              fibersInGrams: food.fibersInGrams,
              addedSugarsInGrams: food.addedSugarsInGrams,
              totalSugarsInGrams: food.totalSugarsInGrams,
            })),
          },
          recipes: {
            create: meal.existingRecipeIds.map(recipeId => ({ recipeId })),
          },
        },
      })

      for (const recipe of meal.newRecipes) {
        await tx.recipe.create({
          data: {
            userId,
            name: recipe.name,
            description: recipe.description,
            coverImageUrl: recipe.coverImageUrl,
            category: recipe.category,
            ingredientFoods: {
              create: recipe.ingredientFoods.map(ingredientFood => ({
                foodId: ingredientFood.foodId,
                amountInGrams: ingredientFood.amountInGrams,
                calories: ingredientFood.calories,
                proteinsInGrams: ingredientFood.proteinsInGrams,
                carbohydratesInGrams: ingredientFood.carbohydratesInGrams,
                fatsInGrams: ingredientFood.fatsInGrams,
                fibersInGrams: ingredientFood.fibersInGrams,
                addedSugarsInGrams: ingredientFood.addedSugarsInGrams,
                totalSugarsInGrams: ingredientFood.totalSugarsInGrams,
              })),
            },
            meals: {
              create: {
                mealId: createdMeal.id,
              },
            },
          },
        })
      }
    }
  }
}
