import type { Food } from "generated/prisma/client";
import type { FindAllFoodsInput } from "src/modules/food/application/types/find-all-foods.types";
import type { SaveFoodInput } from "src/modules/food/application/types/save-food.types";

export abstract class FoodRepository {
  abstract findManyByIds(foodsIds: string[]): Promise<Food[]>;
  abstract findOne(foodId: string): Promise<Food | null>;
  abstract findAll(userId: string, input: FindAllFoodsInput): Promise<Food[]>;
  abstract save(userId: string, input: SaveFoodInput): Promise<Food>;
}
