import { Injectable } from "@nestjs/common";
import { Meal } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";

import { CreateMealInput } from "../../application/types/create-meal.type";
import { MealRepository } from "../../domain/repositories/meal.repository";

@Injectable()
export class PrismaMealRepository
  extends BaseRepository
  implements MealRepository
{
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(
    userId: string,
    scheduledTimeInSeconds: number
  ): Promise<Meal | null> {
    return this.db.meal.findFirst({
      where: {
        userId,
        scheduledTimeInSeconds: {
          lte: scheduledTimeInSeconds,
        },
        diet: {
          isActive: true,
        },
      },
      orderBy: {
        scheduledTimeInSeconds: "desc",
      },
    });
  }

  async create(input: CreateMealInput): Promise<Meal> {
    return this.db.$transaction(async (tx) => {
      const createdMeal = await tx.meal.create({
        data: {
          userId: input.userId,
          dietId: input.dietId,
          name: input.name,
          scheduledTimeInSeconds: input.scheduledTimeInSeconds,
        },
      });

      for (const food of input.foods) {
        await tx.mealFood.create({
          data: {
            foodId: food.foodId,
            amountInGrams: food.amountInGrams,
            mealId: createdMeal.id,
          },
        });
      }

      return createdMeal;
    });
  }
}
