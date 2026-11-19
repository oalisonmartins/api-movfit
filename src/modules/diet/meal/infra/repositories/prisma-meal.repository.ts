import { Injectable } from "@nestjs/common"
import { Meal as PrismaMeal } from "generated/prisma/client"
import { TransactionClient } from "generated/prisma/internal/prismaNamespace"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { MealRecipeInput } from "src/modules/diet/domain/repositories/types/meal-recipe.type"
import { DietMapper } from "src/modules/diet/infra/mappers/diet.mapper"
import { Meal } from "../../domain/entities/meal.entity"
import { MealRecipe } from "../../domain/entities/meal-recipe.entity"
import { MealRepository } from "../../domain/repositories/meal.repository"
import { AddMealRecipeRepositoryInput } from "../../domain/repositories/types/add-meal-recipe.type"
import { CreateMealInput } from "../../domain/repositories/types/create-meal.type"
import { FindDetailedMealInput } from "../../domain/repositories/types/find-detailed-meal.type"
import { FindMealByIdInput } from "../../domain/repositories/types/find-meal-by-id.type"
import { FindMealsByDietIdInput } from "../../domain/repositories/types/find-meals-by-diet-id.type"
import { FindOneMealInput } from "../../domain/repositories/types/find-one-meal.type"
import { RemoveMealRecipeRepositoryInput } from "../../domain/repositories/types/remove-meal-recipe.type"
import { MEAL_INCLUDE, MEAL_RECIPE_INCLUDE } from "../mappers/constants"
import { MealMapper } from "../mappers/meal.mapper"

@Injectable()
export class PrismaMealRepository extends BaseRepository implements MealRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne({ userId, dietId, ...input }: FindOneMealInput): Promise<PrismaMeal | null> {
    return this.db.meal.findFirst({
      where: {
        userId,
        scheduledTimeInSeconds: {
          lte: input.scheduledTimeInSeconds,
        },
        ...(dietId ? { dietId } : { diet: { isActive: true } }),
      },
      orderBy: {
        scheduledTimeInSeconds: "desc",
      },
    })
  }

  async findById({ userId, mealId }: FindMealByIdInput): Promise<PrismaMeal | null> {
    return this.db.meal.findFirst({
      where: {
        id: mealId,
        userId,
      },
    })
  }

  async findDetailedById({ language, userId, mealId }: FindDetailedMealInput): Promise<Meal | null> {
    const meal = await this.db.meal.findFirst({
      where: {
        id: mealId,
        userId,
      },
      include: MEAL_INCLUDE,
    })

    return meal ? MealMapper.toDomain(meal, language) : null
  }

  async create(input: CreateMealInput): Promise<PrismaMeal> {
    return this.db.meal.create({
      data: {
        userId: input.userId,
        dietId: input.dietId,
        name: input.name,
        scheduledTimeInSeconds: input.scheduledTimeInSeconds,
        foods: {
          createMany: {
            data: input.foods.map(food => ({
              foodId: food.foodId,
              amountInGrams: food.amountInGrams,
              calories: food.calories,
              carbohydratesInGrams: food.carbohydratesInGrams,
              fatsInGrams: food.fatsInGrams,
              proteinsInGrams: food.proteinsInGrams,
              addedSugarsInGrams: food.addedSugarsInGrams,
              fibersInGrams: food.fibersInGrams,
              totalSugarsInGrams: food.totalSugarsInGrams,
            })),
          },
        },
      },
    })
  }

  async findManyByDietId({ language, userId, dietId }: FindMealsByDietIdInput): Promise<Meal[]> {
    const meals = await this.db.meal.findMany({
      where: {
        userId,
        dietId,
      },
      orderBy: {
        scheduledTimeInSeconds: "asc",
      },
      include: MEAL_INCLUDE,
    })

    return meals.map(meal => MealMapper.toDomain(meal, language))
  }

  async addRecipe({
    userId,
    mealId,
    source,
    dietTotalMacrosIncrement,
  }: AddMealRecipeRepositoryInput): Promise<MealRecipe> {
    return await this.db.$transaction(async tx => {
      const meal = await tx.meal.findFirstOrThrow({
        where: {
          id: mealId,
          userId,
        },
        select: { dietId: true },
      })

      const recipeId =
        "recipeId" in source ? source.recipeId : await PrismaMealRepository.createRecipe(tx, userId, source.newRecipe)

      const mealRecipe = await tx.mealRecipe.create({
        data: {
          mealId,
          recipeId,
        },
        include: MEAL_RECIPE_INCLUDE,
      })

      await tx.diet.update({
        where: {
          id: meal.dietId,
          userId,
        },
        data: DietMapper.toTotalMacrosIncrement(dietTotalMacrosIncrement),
      })

      return MealMapper.toMealRecipeDomain(mealRecipe)
    })
  }

  async removeRecipe({
    userId,
    mealId,
    recipeId,
    dietTotalMacrosIncrement,
  }: RemoveMealRecipeRepositoryInput): Promise<void> {
    await this.db.$transaction(async tx => {
      const meal = await tx.meal.findFirstOrThrow({
        where: {
          id: mealId,
          userId,
        },
        select: { dietId: true },
      })

      await tx.mealRecipe.delete({
        where: {
          mealId_recipeId: {
            mealId,
            recipeId,
          },
        },
      })

      await tx.diet.update({
        where: {
          id: meal.dietId,
          userId,
        },
        data: DietMapper.toTotalMacrosIncrement(dietTotalMacrosIncrement),
      })
    })
  }

  private static async createRecipe(tx: TransactionClient, userId: string, recipe: MealRecipeInput): Promise<string> {
    const createdRecipe = await tx.recipe.create({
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
      },
      select: { id: true },
    })

    return createdRecipe.id
  }
}
