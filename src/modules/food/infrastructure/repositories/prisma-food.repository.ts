import { Injectable } from "@nestjs/common";
import { Food } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { FindAllFoodsInput } from "src/modules/food/application/types/find-all-foods.types";
import { SaveFoodInput } from "src/modules/food/application/types/save-food.types";
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository";

@Injectable()
export class PrismaFoodRepository extends BaseRepository implements FoodRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(foodId: string): Promise<Food | null> {
    return this.db.food.findFirst({
      where: { id: foodId },
    });
  }

  async findAll(userId: string, input: FindAllFoodsInput): Promise<Food[]> {
    return this.db.food.findMany({
      where: { userId, isRecipe: input.isRecipe },
      orderBy: { name: "asc" },
      take: input.limit,
      skip: input.offset,
    });
  }

  async findManyByIds(foodsIds: string[]): Promise<Food[]> {
    return this.db.food.findMany({
      where: { id: { in: foodsIds } },
    });
  }

  async save(userId: string, input: SaveFoodInput): Promise<Food> {
    return this.db.food.create({
      data: {
        userId,
        name: input.name,
        source: input.source,
        coverImageUrl: input.coverImageUrl,
        description: input.description,
        isRecipe: input.isRecipe,
        caloriePer100gInKcal: input.caloriesPer100gInKcal,
        proteinPer100gInGrams: input.proteinsPer100gInGrams,
        carbPer100gInGrams: input.carbsPer100gInGrams,
        fatPer100gInGrams: input.fatsPer100gInGrams,
      },
    });
  }
}
