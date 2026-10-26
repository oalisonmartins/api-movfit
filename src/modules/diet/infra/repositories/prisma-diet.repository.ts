import { Injectable } from "@nestjs/common"
import { Diet } from "generated/prisma/client"
import { DietUpdateInput, DietWhereInput } from "generated/prisma/models"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { CreateDietRepositoryInput } from "src/modules/diet/domain/repositories/types/create-diet.type"

import { DietWithMeals } from "../../domain/entities/diet.entity"

@Injectable()
export class PrismaDietRepository extends BaseRepository implements DietRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateDietRepositoryInput): Promise<Diet> {
    return this.db.diet.create({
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
  }

  async findOne(where: DietWhereInput): Promise<Diet | null> {
    return this.db.diet.findFirst({
      where,
    })
  }

  async findMany(userId: string, isActive?: boolean): Promise<Diet[]> {
    return this.db.diet.findMany({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: [{ createdAt: "desc" }],
    })
  }

  async delete(dietId: string, userId: string): Promise<Diet> {
    return this.db.diet.delete({
      where: { id: dietId, userId },
    })
  }

  async update(dietId: string, input: DietUpdateInput): Promise<Diet> {
    return this.db.diet.update({
      where: { id: dietId },
      data: input,
    })
  }

  async deactivateActive(userId: string): Promise<void> {
    await this.db.diet.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    })
  }

  async findActiveWithMeals(userId: string): Promise<DietWithMeals | null> {
    const diet = await this.db.diet.findFirst({
      where: { userId, isActive: true },
      include: {
        meals: {
          orderBy: { scheduledTimeInSeconds: "asc" },
          include: { foods: { include: { food: { select: { name: true } } } } },
        },
      },
    })

    if (!diet) return null

    return {
      ...diet,
      meals: diet.meals.map(meal => ({
        id: meal.id,
        name: meal.name,
        scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
        foods: meal.foods.map(mealFood => ({
          foodId: mealFood.foodId,
          foodName: mealFood.food.name as Record<string, string | string[]>,
          amountInGrams: mealFood.amountInGrams,
          calories: mealFood.calories,
          proteinsInGrams: mealFood.proteinsInGrams,
          carbohydratesInGrams: mealFood.carbohydratesInGrams,
          fatsInGrams: mealFood.fatsInGrams,
        })),
      })),
    }
  }
}
