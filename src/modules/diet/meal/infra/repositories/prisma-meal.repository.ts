import { Injectable } from "@nestjs/common"
import { Meal as PrismaMeal } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { Meal } from "../../domain/entities/meal.entity"
import { MealRepository } from "../../domain/repositories/meal.repository"
import { CreateMealInput } from "../../domain/repositories/types/create-meal.type"
import { FindMealByIdInput } from "../../domain/repositories/types/find-meal-by-id.type"
import { FindMealsByDietIdInput } from "../../domain/repositories/types/find-meals-by-diet-id.type"
import { FindOneMealInput } from "../../domain/repositories/types/find-one-meal.type"
import { MEAL_INCLUDE } from "../mappers/constants"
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
}
