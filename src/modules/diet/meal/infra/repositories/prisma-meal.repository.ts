import { Injectable } from "@nestjs/common"
import { Meal } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { MealRepository } from "../../domain/repositories/meal.repository"
import { CreateMealInput } from "../../domain/repositories/types/create-meal.type"
import { FindOneMealInput } from "../../domain/repositories/types/find-one-meal.type"

@Injectable()
export class PrismaMealRepository extends BaseRepository implements MealRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne({ userId, ...input }: FindOneMealInput): Promise<Meal | null> {
    return this.db.meal.findFirst({
      where: {
        userId,
        scheduledTimeInSeconds: {
          lte: input.scheduledTimeInSeconds,
        },
        diet: {
          isActive: true,
        },
      },
      orderBy: {
        scheduledTimeInSeconds: "desc",
      },
    })
  }

  async create(input: CreateMealInput): Promise<Meal> {
    return this.db.$transaction(async tx => {
      const createdMeal = await tx.meal.create({
        data: {
          userId: input.userId,
          dietId: input.dietId,
          name: input.name,
          scheduledTimeInSeconds: input.scheduledTimeInSeconds,
        },
      })

      for (const food of input.foods) {
        await tx.mealFood.create({
          data: {
            foodId: food.foodId,
            mealId: createdMeal.id,
            amountInGrams: food.amountInGrams,
            calories: food.calories,
            carbohydratesInGrams: food.carbohydratesInGrams,
            fatsInGrams: food.fatsInGrams,
            proteinsInGrams: food.proteinsInGrams,
            addedSugarsInGrams: food.addedSugarsInGrams,
            fibersInGrams: food.fibersInGrams,
            totalSugarsInGrams: food.totalSugarsInGrams,
          },
        })
      }

      return createdMeal
    })
  }
}
